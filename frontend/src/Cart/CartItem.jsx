import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { addItemsToCart, removeErrors, removeItemFromCart, removeMessage } from "../features/cart/cartSlice";
import { useSelector, useDispatch } from "react-redux";

function CartItem({ item }) {
  const { success, loading, error, message, cartItems } = useSelector(
    (state) => state.cart,
  );
  const dispatch = useDispatch();
  const [quantity, setQuantity] = useState(item.quantity);

  const decreaseQuantity = () => {
    if (quantity <= 1) {
      toast.error("Quantity cannot be less than one!");
      dispatch(removeErrors());
      return;
    }
    setQuantity((qty) => qty - 1);
  };

  const increaseQuantity = () => {
    if (item.stock <= quantity) {
      toast.error("Cannot exceed available stock!");
      dispatch(removeErrors());
      return;
    }
    setQuantity((qty) => qty + 1);
  };

  const handleUpdate = () => {
    if (loading) return;
    if (quantity !== item.quantity) {
      dispatch(addItemsToCart({ id: item.product, quantity }));
      toast.success("Item updated in cart successfully", { position: "top-center", autoClose: 3000 });
    }
  };

  useEffect(() => {
    if (error) {
      toast.error(error.message || error, { position: "top-center", autoClose: 3000 });
      dispatch(removeErrors());
    }
  }, [dispatch, error]);

  useEffect(() => {
    if (success) {
      toast.success(message, { position: "top-center", autoClose: 3000 });
      dispatch(removeMessage());
    }
  }, [dispatch, success, message]);

  const handleRemove = () => {
    if (loading) return;
    dispatch(removeItemFromCart(item.product));
    toast.success("Item removed from cart successfully", { position: "top-center", autoClose: 3000 });
  };

  return (
    <div className="cart-item">
      <div className="item-info">
        <img src={item.image} alt={item.name} className="item-image" />
        <div className="item-details">
          <h3 className="item-name">{item.name}</h3>
          <p className="item-price">
            <strong>Price: </strong>${item.price.toFixed(2)}
          </p>
          <p className="item-quantity">
            <strong>Quantity: </strong>
            {item.quantity}
          </p>
        </div>
      </div>

      <div className="quantity-controls">
        <button
          className="quantity-button decrease-btn"
          onClick={decreaseQuantity}
          disabled={loading}
        >
          -
        </button>
        <input
          type="number"
          min={1}
          max={item.stock}
          value={quantity}
          className="quantity-input"
          onChange={(e) => {
            const v = parseInt(e.target.value, 10);
            if (isNaN(v) || v < 1) setQuantity(1);
            else if (v > item.stock) setQuantity(item.stock);
            else setQuantity(v);
          }}
        />
        <button
          className="quantity-button increase-button"
          onClick={increaseQuantity}
          disabled={loading}
        >
          +
        </button>
      </div>

      <div className="item-total">
        <span className="item-total-price">
          {(item.price * item.quantity).toFixed(2)}
        </span>
      </div>

      <div className="item-actions">
        <button
          className="update-item-btn"
          onClick={handleUpdate}
          disabled={loading || quantity === item.quantity}
        >
          {loading ? "Updating" : "Update"}
        </button>
        <button className="remove-item-btn" disabled={loading} onClick={handleRemove}>Remove</button>
      </div>
    </div>
  );
}

export default CartItem;
