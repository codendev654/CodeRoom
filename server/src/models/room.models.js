import mongoose from "mongoose";

const roomSchema = mongoose.Schema({
    roomId : {
        type: String,
        required: true,
        unique: true,
    },
    document : {
        type: Buffer,
        default: null
    },
}, {
    timestamps: true
});

const Room = mongoose.model("Room", roomSchema);

export default Room;