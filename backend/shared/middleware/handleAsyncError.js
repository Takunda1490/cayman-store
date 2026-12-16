/* wraps the controller in .catch(next), so any thrown error is passed on to the error middleware instead of crashing the server. */

export default (myErrorFun)=>(req,res,next)=>{
    Promise.resolve(myErrorFun(req,res,next)).catch(next)
}