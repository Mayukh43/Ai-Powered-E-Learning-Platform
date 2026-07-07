import {useEffect,useState} from "react";
import axios from "axios";

const Receipt=()=>{

const [receipts,setReceipts]=useState([]);

useEffect(()=>{

loadReceipts();

},[]);

const loadReceipts=async()=>{

const token=localStorage.getItem("token");

const res=await axios.get(

"http://localhost:5000/api/receipt/my-receipts",

{

headers:{
Authorization:`Bearer ${token}`
}

}

);

setReceipts(res.data);

};

if(receipts.length===0){

return(

<div style={{

minHeight:"80vh",

display:"flex",

justifyContent:"center",

alignItems:"center",

fontSize:"28px",

fontWeight:"bold"

}}>

No Payment Receipts Found

</div>

);

}

return(

<div className="receipt-page">

<h1>Payment Receipts</h1>

{

receipts.map((r)=>(

<div
key={r._id}
className="receipt-card"
>

<h2>{r.course.title}</h2>

<p>

Transaction ID :

{r.transactionId}

</p>

<p>

Amount :

₹{r.amount}

</p>

<p>

Payment :

{r.paymentMethod}

</p>

<p>

Status :

{r.status}

</p>

<p>

Purchased On :

{

new Date(r.createdAt)

.toLocaleDateString()

}

</p>

</div>

))

}

</div>

);

};

export default Receipt;