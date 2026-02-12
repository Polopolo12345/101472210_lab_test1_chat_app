const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const ioSocket = require('socket.io');
const User = require('./models/users');
const Group_message = require('./models/groupMessage');
const Private_message = require('./models/privateMessage');

const app = express();

app.use(express.json());
app.use(express.urlencoded({extended: true}))
app.use(express.static(path.join(__dirname, "/view")));

mongoose.connect("mongodb+srv://carltran2005_db_user:iW3OT0psttrI21lR@cluster0.1kms1j0.mongodb.net/?appName=Cluster0")
.then(() => console.log('Database connected'))
.catch(err => console.log(err));

app.get('/', (req, res) => res.sendFile(path.join(__dirname, '/view/signup.html')))
app.get('/login', (req, res) => res.sendFile(path.join(__dirname + '/view/login.html')))
app.get('/chat', (req, res) => res.sendFile(path.join(__dirname + '/view/chat.html')))

app.post('/signup', async (req, res) => {
  const { username, firstname, lastname, password } = req.body;
  try {
    if( await User.findOne({ username }) ) return res.json({ success: false, message: "Username already exists"})
    const user = new User({ username, firstname, lastname, password });
    await user.save();
    res.json({ success: true, message: 'User registered successfully' });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.json({ success: false, message: 'User not found' });
  if (user.password !== password) return res.json({ success: false, message: 'Invalid password' });
  res.json({ success: true, username: user.username });
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
})
const ioServer = ioSocket(server);

ioServer.on('connection', (socket) => {
    console.log('New user connected');
    socket.on('joinRoom', (room, username) => {
        socket.join(room);
        socket.to(room).emit('message', `${username} has joined the room`);
    });
    socket.on('leaveRoom', (room, username) => {
        socket.leave(room);
        socket.to(room).emit('message', `${username} has left the room`);
    });

    socket.on('chatMessage', async({ from_user, room, message, to_user }) => {
        if(room) {
            const groupMsg = new Group_message({ from_user, room, message });
            await groupMsg.save();
            ioServer.to(room).emit('message', `${from_user}: ${message}`);
        } else if (to_user) {
            const privateMsg = new Private_message({ from_user, to_user, message });
            await privateMsg.save();
            ioServer.to(to_user).emit('privateMessage', { from_user, message });
        }
    });

    socket.on('typing', (room, username) => {
        socket.to(room).emit('typing', `${username} is typing...`);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});