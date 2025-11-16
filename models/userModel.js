import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true,
    min: 18 
  },
  mobile: {
    type: String
  },
  email: {
    type: String
  },
  address: {
    type: String,
    required: true
  },
  aadharCardNumber: {
    type: Number,
    required: true,
    unique: true 
  },
  voterCardNumber: {
    type: String,
    required: true,
    unique: true 
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['voter', 'admin'],
    default: 'voter'
  },
  isVoted: {
    type: Boolean,
    default: false
  },
  image: {
    type: String,
    default:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAADwCAYAAAA+VemSAAAACXBIWXMAABCcAAAQnAEmzTo0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAA5uSURBVHgB...'
  }
});

const userModel = mongoose.models.User || mongoose.model('User', userSchema);
export default userModel;
