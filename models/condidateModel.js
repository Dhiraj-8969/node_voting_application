import mongoose from 'mongoose';

const condidateSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    party: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    image: { 
        type: String,
        required: true
    },
    votes: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        voteAt: {
            type: Date,
            default: Date.now()
        }
    }],
    voteCount: {
        type: Number,
        default: 0
    }
});

const condidateModel = mongoose.models.Condidate || mongoose.model('Condidate', condidateSchema);
export default condidateModel;