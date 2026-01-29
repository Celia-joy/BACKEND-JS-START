const express = require("express");
const app = express();
const PORT =  4800;

app.use(express.json());

//Logger middleware
app.use((req, res, next)=>{
    const time = new Date().toISOString();
    console.log(`${time} ${req.method} ${req.url} - from ${req.ip}`);
    next();
});
let users = [
    {id:1,name:"Celia", city:"Huye", age:15},
    {id:2, name:"Joy", city:"Bugesera", age:15}
];
//Authentication Check Middleware
const requireAuth = (req, res, next)=>{
    const authHeader = req.headers.authorization;
    if(!authHeader){
        return res.status(401).json({
            success:false,
            error:"No authorization header"
        });
    }

    const token = authHeader.split(" ")[1];

    if(token !== "my-secret-token-123"){
        return res.status(401).json({
            success: false,
            error: "Invalid token"
        });
    }
    next();
};
//Gettin' all users
app.get("/users", requireAuth, (req, res)=>{
     res.json({
        success:true,
        count:users.length,
        data:users
    });
});

//Getting one user
app.get("/users/:id",requireAuth,  (req, res)=>{
    const id = Number(req.params.id);
    const user = users.find(u=>u.id === id);
    if(!user){
        return res.status(404).json({error: "User not found"});
    }
    res.json(user);
});

//Knowing who you are
app.get("/whoami",requireAuth, (req, res)=>{
    const userAgent = req.headers["user-agent"] || "Unknown browser";
    const auth = req.headers.authorization || "No token";

    res.json({
    message:"Who are you?",
    yourBrowser: userAgent,
    yourToken: auth
  });
});

//Users's searching age and city
app.get("/search-users",requireAuth, (req, res)=>{
    const {minAge, city} = req.query;
    let result = users;
    if(city){
        result = result.filter(u=>u.city.toLowerCase()=== city.toLowerCase());
    }
    if(minAge){
        result = result.filter(u=>u.age === Number(minAge));
    }
    res.json({
        success:true,
        count:result.length,
        data:result
    });
});

//Reading message
app.get("/",(req, res) => {
  res.json({ message: "Welcome to Celia & Joy's User API 🚀" });
});

//Creating a new user
app.post("/users",requireAuth,  (req, res)=>{
    const {name,age, city} = req.body
    if(!name || !age || !city){
        return res.status(400).json({error:"Name, age and city are required!"})
    }
    const newUser = {
        id: users.length+1,
        name,
        age:Number(age), 
        city
    };
    users.push(newUser);

    res.status(201).json({
        success:true,
        message:"User created",
        data:newUser
    });

});

//Updating the user
app.put("/users/:id",requireAuth,  (req, res)=>{
    const id = Number(req.params.id);
    const {name, age, city} = req.body;

    const user = users.find(u=>u.id === id);
    if(!user){
        return res.status(404).json({error:"User not found"});
    }

    if(name)user.name = name;
    if(age !== undefined) user.age = Number(age);
    if(city) user.city = city;
    
    res.json({
        success:true,
        data:user
    });
});

//Deleting user
app.delete("/users/:id",requireAuth,  (req, res)=>{
    const id = Number(req.params.id);
    const index = users.findIndex(u=>u.id === id);

    if(index === -1){
        return res.status(404).json({error:"User not found"});
    }
    const deletedUser = users.splice(index, 1)[0];
    res.json({
        success:true,
        message:"User deleted",
        deleted: deletedUser
    });
});

//Handling 404 errors
app.use((req, res)=>{
    res.status(404).json({error:"Route not found"});
});

app.use((err, req, res, next)=>{
    console.error("Server error:", err.stack);
     res.status(500).json({
        success:false,
        error:"Something went wrong with server! "
     });
});

//Where port is running(Where the app is listening the server)
app.listen(PORT, ()=>{
    console.log(`API running on http://localhost:${PORT}`);
});