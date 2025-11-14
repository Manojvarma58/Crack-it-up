import React from 'react'
import { SignIn } from '@clerk/clerk-react'

function Signing() {
    return (
        <div className='d-flex justify-content-center align-items-center h-100'>
            <SignIn/>
        </div>
    )
}

export default Signing
