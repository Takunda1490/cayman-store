import handleAsyncError from "../middleware/handleAsyncError.js";
import { instance } from "../server.js";

export const processPayment = handleAsyncError(async(req , res)=>{
    const options={
        amount:Number(req.body.amount*100),
        currency:'USD'

    }
    const orders = await instance.orders.create(options)
    res.status(200).json({
        success:true,
        order
    })
})