const express = require("express");
const app = express();
const session =require("express-session")
const bcrypt = require("bcryptjs")
const mongoose = require("mongoose")
const User = require('./model/model')


mongoose.connect('mongodb://127.0.0.1:27017/user-crud')
 .then(()=>console.log("connected!") )

app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.set("view engine","ejs");

app.use(session({
    secret:'secret123',
    resave:false,
    saveUninitialized:false
}))

let checkLogin = (req,res,next) =>{
    if(req.session.user){
        next()
    }else{
        res.redirect('/login')
    }
}

app.get("/",checkLogin,(req,res)=>{
    res.send(`<h1>home page</h1> <p> hello,${req.session.user}<p>
        <a href="logout">logout</a>
        `);

})

app.get("/profile",checkLogin,(req,res)=>{
    res.send(`<h1>profile page<h1> <p>hello,${req.session.user}<p>
        <a href="logout">logout</a>
        `)
    
})

app.get("/login",(req,res)=>{
    if(req.session.user){
        res.redirect("/")
    } else {
        res.render("login",{error:null});

    }
});

app.get('/register',(req,res)=>{
    res.render('register');
});
app.post('/register', async (req, res) => {
    const { username, userpassword } = req.body;

    const hashedPassword = await bcrypt.hash(userpassword, 10);

    // res.send({
    //     username,
    //     userpassword: hashedPassword
    // });

    await User.create({username,userpassword:hashedPassword})
    res.redirect("/login")
});
app.post('/login', async (req, res) => {
    const { username, userpassword } = req.body

    const user = await User.findOne({ username }) // 

    if (!user) return res.render('login', { error: 'User not found' })

    const isMatch = await bcrypt.compare(userpassword, user.userpassword)
    if (!isMatch) return res.render('login', { error: 'Invalid password' })

        req.session.user=username
        res.redirect('/')


})

app.get('/logout',(req,res) =>{
    req.session.destroy(() =>{
        res.redirect("/login")
    
    })

})





app.listen(3000,() =>{
    console.log("server runing on port 3000");
});
