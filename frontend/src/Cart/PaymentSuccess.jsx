import React from 'react'
import '../CartStyles/PaymentSuccess.css'
import { Link, useSearchParams } from 'react-router-dom'

function paymentSuccess() {
  const [searchParams]=useSearchParams()
  const reference = searchParams.get('reference')

  return (
<div className="payment-success-container">
  <div className="success-icon">
    <div className="checkmark">
      <h1>Order Confirmed</h1>
      <p>Your Payment was successful. Reference ID <strong></strong></p>
      <Link className='explore-btn' to='/' >Explore More Products</Link>
    </div>
  </div>
</div>
  )
}

export default paymentSuccess