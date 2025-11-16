import userModel from '../models/userModel.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { v2 as cloudinary } from 'cloudinary';
import condidateModel from '../models/condidateModel.js';

export const signupUser = async (req, res) => {
  try {
    const { name, age, address, aadharCardNumber, voterCardNumber, password, mobile, email } = req.body;

    // Basic validation
    if (!name || !age || !address || !aadharCardNumber || !voterCardNumber || !password) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Check duplicates
    const existingAadhar = await userModel.findOne({ aadharCardNumber });
    if (existingAadhar) {
      return res.status(409).json({ success: false, message: 'User with this Aadhar Card Number already exists' });
    }

    const existingVoter = await userModel.findOne({ voterCardNumber });
    if (existingVoter) {
      return res.status(409).json({ success: false, message: 'User with this Voter Card Number already exists' });
    }

    // Hash password
    const encryptedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await userModel.create({
      name,
      age,
      address,
      aadharCardNumber,
      voterCardNumber,
      password: encryptedPassword,
      mobile,
      email
    });

    // Generate JWT
    const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token
    });

  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { aadharCardNumber, password } = req.body;
    if (!aadharCardNumber || !password) {
      return res.status(400).json({ success: false, message: 'Aadhar Card Number and Password are required' });
    }
    const user = await userModel.findOne({ aadharCardNumber });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid Aadhar Card Number or Password' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid Aadhar Card Number or Password' });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.status(200).json({ success: true, message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export const getUserProfile = async (req, res) => {
  try {
    const { userId } = req.user;
    const user = await userModel.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

export const updateUserPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { userId } = req.user;
    const user = await userModel.findById(userId);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid current password' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ success: true, message: 'Password updated successfully' });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: err.message });
  }
}

export const updateUserProfile = async (req, res) => {
  try {
    const { name, age, address, voterCardNumber, mobile, email } = req.body;
    const { userId } = req.user;
    const imageFile = req.file;
    const user = await userModel.findByIdAndUpdate(userId, { name, age, mobile, address, email, voterCardNumber })

    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: 'image' })
      const imageURL = imageUpload.secure_url

      await userModel.findByIdAndUpdate(userId, { image: imageURL })
    }
    res.status(200).json({ success: true, message: 'Profile updated successfully' });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
}

// voting controller 
export const userCanVote = async (req, res) => {
  try {
    const { userId, userRole } = req.user;
    const condidateID = req.params.condidateID;
    const candidate = await condidateModel.findById(condidateID);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Condidate not found" });
    }
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (user.isVoted) {
      return res.status(400).json({ success: false, message: 'You have already voted' });
    }
    if (userRole === 'admin') {
      return res.status(403).json({ success: false, message: 'admin is not allowed' });
    }
    candidate.votes.push({ user: userId })
    candidate.voteCount++;
    await candidate.save();
    user.isVoted = true
    await user.save();
    res.status(200).json({ success: true, message: 'voting recorded successfully' })
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: err.message });
  }
}

export const userAccessVoted = async (req, res) => {
  try {
    const { userRole } = req.user;
    const { voterCardNumber } = req.body;
    const user = await userModel.findOne({ voterCardNumber });
    if (userRole !== 'admin') {
      return res.status(403).json({ success: false, message: "Only admin can access this route" });
    }
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.isVoted = false
    await user.save();
    res.status(200).json({ success: true, message: 'User voting status reset successfully' });

  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: err.message });
  }
}

export const checkResult = async (req, res) => {
  try {
    const candidates = await condidateModel.find().sort({ voteCount: 'desc' });
    const voteRecord = candidates.map((data) => {
      return {
        name: data.name,
        party: data.party,
        count: data.voteCount,
        image: data.image
      }
    })
    res.status(200).json({ success: true, voteRecord });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: err.message });
  }
}