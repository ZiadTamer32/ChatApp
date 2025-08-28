import moongoose from "mongoose";

const messageSchema = new moongoose.Schema(
  {
    sender: {
      type: moongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiver: {
      type: moongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
  },
  { timestamps: true }
);

const MessageModel = moongoose.model("Message", messageSchema);

export default MessageModel;
