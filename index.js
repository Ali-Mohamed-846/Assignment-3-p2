const express = require('express')
const fs = require("fs/promises")
const path = require("path")
const {randomUUID} = require("crypto")
const app = express();
const port = 3000
const filePath = path.resolve("users.json")
async function getUsers(filePath) {
    const data  = await fs.readFile(filePath, "utf-8")
    const users = JSON.parse(data)
    return users
}
async function saveUsers(users) {
    return await fs.writeFile(filePath, JSON.stringify(users, null, 2))
}

app.use(express.json())

app.get('/users', async (req, res) => {
    try {
const users = await getUsers(filePath)
return res.json(users)
}
catch (error) {
    return res.status(400).json({
        message: "no such file",
      
    });
}})



app.get('/user/getByName', async (req, res) => {
const {name} = req.query
const users = await getUsers(filePath)
const usersBySameName = users.filter((user)=> user.name.toLowerCase() === name.toLowerCase())

if (!usersBySameName.length){

  return res.status(404).json({
            message: "Users not found"
        })
    
    }

    return res.json({usersBySameName})

})

app.get("/user/filter" , async (req ,res)=>{
const {minAge} = req.query
const users = await getUsers(filePath)
 const minAgeUsers = users.filter((user)=>user.age>=minAge)
if(!minAgeUsers.length){
      return res.status(404).json({
            message: "User not found"
        })}

return  res.json({minAgeUsers})
})


app.get('/user/:id', async (req, res) => {
const {id} = req.params
const users = await getUsers(filePath)
const user = users.find((user)=> user.id === id)

if (!user){

  return res.status(404).json({
            message: "User not found"
        })
    
    }

    return res.json({user})

})




app.post("/user", async (req, res) => {
  const { name, email, age } = req.body;

  if (!name || !email) {
    return res
      .status(400)
      .json({ message: "Name and Email both are required" });
  }

  const users = await getUsers(filePath);

  const emailExists = users.find((user) => user.email === email);

  if (emailExists) {
    return res.status(409).json({ message: "Email already exists" });
  }
const newUser = {
    id: randomUUID(),  name,email, age};
    users.push(newUser);
    await saveUsers(users);
  return res.json({ message: "user registered successfully",  newUser });
});



app.patch("/user/:id" , async (req,res)=>{
    const {age , name , email } =req.body
    const users = await getUsers(filePath);

    const user = users.find((user)=>(user.id == req.params.id)) 

    if (!user){
        return res.status(404).json({massage : "User not found"});
    }
    if (email){
        const emailExists = users.some((user)=>user.email===email && user.id !== req.params.id)
        if(emailExists){
          return res.status(404).json({massage : "Email already in use"});
        }
        user.email = email
    }
    if(name){
            user.name = name
    }
    if(age){
            user.age = age
    }
 
    await saveUsers(users);
    return res.json({massage : "user updated successfully" ,user})
  
})



app.delete("/user/{:id}" ,  async (req ,res)=>{
    const users = await getUsers(filePath);
const userIndex = users.findIndex((user)=>user.id===req.params.id)
if (userIndex === -1){

  return res.status(404).json({
            message: "User not found"
        });
}
const deleteUser = users.splice(userIndex , 1)
await saveUsers(users)

  return res.status(200).json({
        message: "User deleted successfully"
        });
})




app.all("{/*Invalid}", (req, res) => {
  return res.status(404).json({ message: "Invalid Routing" });
});

app.listen(port , ()=>{
    console.log(`The app is running on port::${port}`)
})