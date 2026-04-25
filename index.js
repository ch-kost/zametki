const { text } = require('body-parser')
const express = require('express')
const { count, error } = require('node:console')
const { title } = require('node:process')
const { getDefaultHighWaterMark } = require('node:stream')
const jwt = require('jsonwebtoken')
const SECRET_KEY = "my_secret_key"
const app=express()
const PORT =3000
const notes = []
const users = []
app.use(express.json())
//middleware
app.use((req,res,next) => {
    console.log("metod: ",req.method)
    console.log("urlL:",req.url);
    console.log("time",new Date().toLocaleTimeString());
    console.log("-------------");
    next()
})
// middleware dlya proverki tokena
function checkToken(req,res,next) {
    const authHeader = req.headers.authorization
    if (!authHeader) {
        return res.status(401).json({
            error: "net tokena"
        })
    }
    const token = authHeader.split(" ")[1]
    if (!token) {
        return res.status(401).json({
            error: "net tokena"
        })
    }
    try {
        const decoded = jwt.verify(token, SECRET_KEY)
        req.user = decoded
        next()
    } catch (err) {
        return res.status(401).json({
            error: "nepravilniy token"
        })
    }
}
// registraciya polzovatelya
app.post("/register",(req,res) => {
    const username = req.body.username
    const password = req.body.password
    if (!username) {
        return res.status(400).json({
            error: "nema username"
        })
    }
    if (!password) {
        return res.status(400).json({
            error: "nema password"
        })
    }
    const zaregistrirovan = users.find((item) => item.username === username)
    if (zaregistrirovan) {
        return res.status(400).json({
            error: "polzovatel s takim username uzhe zaregistrirovan"
        })
    }
    const newUser = {
        id:Date.now(),
        username: username,
        password: password
    }
    users.push(newUser)
    res.status(201).json({
        message: "polzovatel zaregistrovan",
        user: newUser
    })
})
// login polzovatelya
app.post("/login",(req,res) => {
    const username = req.body.username
    const password = req.body.password
    const user = users.find((item) => item.username === username && item.password === password)
    if (!user) {
        return res.status(401).json({
            error: "nepravilniy username ili password"
        })
    }
    const token = jwt.sign({
        id: user.id,
        username: user.username
    },SECRET_KEY,{expiresIn: "1h"})
    res.json({
        message: "vhod uspeshniy",
        token: token
    })
})

app.get("/",(req,res) => {
    res.json({
        message: "notes api robataet"
    })
})
// poluchat vse zametki
app.get("/notes",(req,res) => {
    res.json({
        count:notes.length,
        notes:notes
    })
})
// poluchat zametku po id
app.get("/notes/:id",(req,res) =>{
    const id = req.params.id
    const note = notes.find((item) => item.id == id)
    if (!note) {
        return res.status(404).json({
            error: "zametka ne naydena"
        })
    }
    res.json({
        note:note
    })
})
// udalyat zametku po id
app.delete("/notes/:id",checkToken,(req,res) => {
    const id = req.params.id
    const noteIndex= notes.findIndex((item) => item.id == id)
    if (noteIndex === -1) {
        return res.status(404).json({
            error: "zametka ne naydena"
        })
    }
    const delNote = notes.splice(noteIndex,1) // splice - udalyaet element iz massiva i vozvrawaet ego
    res.json({
        message: "zametka udalenna",
        note: delNote[0]
    })
})
// obnovlyat zametku po id
app.patch("/notes/:id",checkToken,(req,res) => {
    const id =Number(req.params.id)
    const note = notes.find((item) => item.id === id)
    if (!note) {
        return res.status(404).json({
            error: "zametka ne naydena"
        })
    }
    if (req.body.title) {
        note.title = req.body.title
    }
    if (req.body.text) {
        note.text = req.body.text
    }
    res.json({
        message: "zametka obnovlena",
        note: note
    })
})
// sozdavat zametku
app.post("/notes", checkToken, (req,res) => {
    const title = req.body.title;
    const text = req.body.text;    
    if (!title) {
        return res.status(400).json({
            error: "nema title "
        })
    }
    if (!text) {
        return res.status(400).json({
            error: "nema text "
        })
    }
    const newNote = {
        id:Date.now(),
        title: title,
        text: text,
        userId: req.user.id
    }

    notes.push(newNote)

    res.status(201).json({
        message: "zametka sozdana",
        note:newNote
    })
})


app.listen(PORT,() => {
    console.log(`Server started: http://localhost:${PORT}`)
});