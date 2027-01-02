import {ddfPublicApproved,ddfCredentialsPresent} from '../_shared/ddf-client.js'
export function onRequestGet({env}){
 return Response.json({ddf:{credentialsPresent:ddfCredentialsPresent(env),publicEnabled:ddfPublicApproved(env)}},{headers:{
 'Access-Control-Allow-Origin':'https://equityclimb-calgary-intelligence.immensefort256.chatgpt.site','Cache-Control':'no-store'}})
}
