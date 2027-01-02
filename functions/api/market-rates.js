// Expose only the three public rate series used by the standalone analyzer.
import {onRequestGet as boc} from './boc.js'
export async function onRequestGet(){
 const response=await boc({request:new Request('https://equityclimb.pages.dev/api/boc')})
 const {policy,bond5,fiveYearPosted}=await response.json()
 return Response.json({policy,bond5,fiveYearPosted},{status:response.status,headers:{
 'Access-Control-Allow-Origin':'https://equityclimb-calgary-intelligence.immensefort256.chatgpt.site','Cache-Control':'no-store'}})
}
