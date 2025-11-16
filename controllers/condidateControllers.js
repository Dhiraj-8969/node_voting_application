import { v2 as cloudinary } from 'cloudinary';
import condidateModel from "../models/condidateModel.js";

export const registerCondidate = async (req, res) => {
  try {
    const { userRole } = req.user;
    if (userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can register a new condidate' });
    }
    const { name, age, party } = req.body;
    const image = req.file;
    if (!name || !age || !party || !image) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    
    const imageUpload = await cloudinary.uploader.upload(image.path, { resource_type: 'image' })
    const imageURL = imageUpload.secure_url;
    const newCondidate = new condidateModel({
      name,
      age,
      party,
      image: imageURL,
    });
    await newCondidate.save();
    res.status(201).json({ success: true, message: 'Condidate registered successfully' });
  }catch(err){
    console.log(err);
      res.status(500).json({success: false, message: err.message });
  }
}
  
export const getAllCondidates = async (req, res) => {
  try {
    const condidates = await condidateModel.find(); 
    res.status(200).json({ success: true, condidates });

  } catch (err) { 
    console.log(err);
    res.status(500).json({ success: false, message: err.message });
  }
}

export const updataCondidate = async (req, res) => {
 try{
  const condidateID = req.params.condidateID;
  const {name, age, party} = req.body;
  const image = req.file;
  const {userRole} = req.user;
  if (userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can Updata Condidate' });
  }

  const imageUpload = await cloudinary.uploader.upload(image.path, { resource_type: 'image' })
  const imageURL = imageUpload.secure_url;

  const updataCondidateDatd = {
    name,
    age,
    party,
    image: imageURL,
  }
  const response = await condidateModel.findByIdAndUpdate(condidateID, updataCondidateDatd, {
      new: true,
      runValidators: true,
  });
  if (!response) {
    return res.status(404).json({ success: false, message: 'Condidate not found' });
  }
  res.status(200).json({ success: true, message: 'Condidate updated successfully'});
}catch(err){
  console.log(err);
  res.status(500).json({ success: false, message: err.message });
}}

export const deleteCondidate = async (req, res) => {
  try {
    const condidateID = req.params.condidateID;
    const { userRole } = req.user;
    if (userRole !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admin can delete Condidate' });
    }
    
    const response = await condidateModel.findByIdAndDelete(condidateID); 
    if (!response) {
      return res.status(404).json({ success: false, message: 'Condidate not found' });
    }
    res.status(200).json({ success: true, message: 'Condidate deleted successfully' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: err.message });
  }}

