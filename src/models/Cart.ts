import mongoose, {Model, Schema} from "mongoose";


interface ICartItem {
    product: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
}

export interface Icart {
    user: mongoose.Types.ObjectId;
    items: ICartItem[];
}

const cartSchema = new Schema<Icart>({
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    items: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        variant: {
          type: String,
          default: "",
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
      },
    ],
},
{ timestamps: true }
)


const Cart: Model<Icart> = mongoose.models.Cart || mongoose.model<Icart>("Cart", cartSchema);

export default Cart;