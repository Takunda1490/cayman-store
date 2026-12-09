import { AccountBalance, LibraryAddCheck, LocalShipping } from '@mui/icons-material'
import React from 'react'

function CheckoutPath({activePath}) {
    const path = [
      {
        label: "Shipping Details",
        icon: <LocalShipping />,
      },
      {
        label: "Confirm Order",
        icon: <LibraryAddCheck />,
      },
      {
        label: "Payment",
        icon: <AccountBalance />,
      },
    ];
  return (
    <div className="checkoutPath">
      {path.map((item,index)=>(
        <div 
        className="checkoutPath-step" 
        key={index} 
        active={activePath === index ? "true" : undefined}
        completed={activePath >= index ? "true" : undefined}
        >
        <p className="checkoutPath-icon">
          {item.icon}
        </p>
        <p className="checkoutPath-icon">{item.label}</p>
      </div>))}
    </div>
  );
}

export default CheckoutPath