import mongoose, {Model, Schema} from 'mongoose'


export interface UserType {
    name: string;
    email: string;
    password?: string;
    image?: string;
    role: "USER" | "ADMIN";
}

const userSchema = new Schema<UserType>({
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      select: false,
    },

    image: {
      type: String,
      default: "",
    },

    role: {
        type: String,
        enum: ["USER", "ADMIN"],
        default: "USER"
    },
},
{
    timestamps: true
}
)


const User: Model<UserType> = mongoose.models.User || mongoose.model<UserType>("User", userSchema);

export default User;