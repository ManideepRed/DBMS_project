import { useState } from "react";

export default function Register(){
  const [form,setForm]=useState({});
  const [secretKey,setSecretKey]=useState("");

  const register = async ()=>{
    await fetch("http://localhost:5000/api/auth/register",{
      method:"POST",
      headers:{ "Content-Type":"application/json"},
      body:JSON.stringify({...form,secretKey})
    });
    alert("Registered!");
  };

  return (
    <div className="p-8 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Register</h2>

      <input placeholder="Name" className="border p-2 w-full mb-2"
        onChange={e=>setForm({...form,name:e.target.value})}/>

      <input placeholder="Email" className="border p-2 w-full mb-2"
        onChange={e=>setForm({...form,email:e.target.value})}/>

      <input placeholder="Password" className="border p-2 w-full mb-2"
        onChange={e=>setForm({...form,password:e.target.value})}/>

      <select
        className="border p-2 w-full mb-2"
        onChange={e=>setForm({...form,role:e.target.value})}
        >
        <option value="student">Student</option>
        <option value="instructor">Instructor</option>
        <option value="systemAdmin">Admin</option>
        <option value="dataAnalyst">Analyst</option>
       </select>


      {(form.role==="systemAdmin" || form.role==="dataAnalyst") && (
        <input
            placeholder="Enter Secret Key"
            className="border p-2 w-full mb-2"
            onChange={e=>setSecretKey(e.target.value)}
        />
        )}



      <button onClick={register}
        className="bg-green-500 text-white px-4 py-2">
        Register
      </button>
    </div>
  );
}
