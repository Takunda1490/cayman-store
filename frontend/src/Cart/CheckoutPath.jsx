import { AccountBalance, ArrowForward, LibraryAddCheck, LocalShipping } from '@mui/icons-material'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import '../CartStyles/CheckoutPath.css'

const STEPS = [
  { label: "Shipping Details", icon: <LocalShipping />, path: "/shipping" },
  { label: "Confirm Order", icon: <LibraryAddCheck />, path: "/order/confirm" },
  { label: "Payment", icon: <AccountBalance />, path: "/process/payment" },
];

function CheckoutPath({ activePath = 0 }) {
  const navigate = useNavigate();
  return (
    <div className="checkoutPath-outer">
      <nav className="checkoutPath" aria-label="Checkout progress">
        {STEPS.map((item, index) => {
          const isActive = activePath === index;
          const isCompleted = activePath > index;
          return (
            <React.Fragment key={index}>
              <button
                type="button"
                className={`checkoutPath-step${isActive ? " active" : ""}${isCompleted ? " completed" : ""}`}
                onClick={() => {
                  if (isCompleted || isActive) navigate(item.path);
                }}
                disabled={!isCompleted && !isActive}
                aria-current={isActive ? "step" : undefined}
              >
                <span className="checkoutPath-icon">{item.icon}</span>
                <span className="checkoutPath-label">{item.label}</span>
              </button>
              {index < STEPS.length - 1 && (
                <span className={`checkoutPath-arrow${isCompleted ? " completed" : ""}`}>
                  <ArrowForward />
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}

export default CheckoutPath
