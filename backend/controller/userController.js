import User from '../model/userModel.js'

import { genBcryptPassword, compareBcryPassword } from '../service/bcryptPasswordEndCoder.js'
import { genToken } from '../service/jwtService.js'
import { sendActivityNotification } from '../service/chatInLoveBotService.js'

const notifyActivity = (activity) => {
    void sendActivityNotification(activity).catch((error) => {
        console.error(`ChatInLove activity notification failed: ${error.message}`)
    })
}


export const registerUser = async (req, res) => {
    try {
        const { username, password } = req.body;
        const email = req.body.email?.trim().toLowerCase();

        const ifExistingUser = await User.findOne({ email })
        if (ifExistingUser) {
            return res.status(400).json({ message: "User already exists" })
        }
        if (password.length < 8) { 
            return res.status(400).json({
                success: false,
                message: `password min 8 charter`
            })
        }

        const user = await User.create({
            username,
            email,
            password: await genBcryptPassword(password)
        })
        res.status(201).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: genToken(user._id)
        })
        notifyActivity({ event: 'user_registered', username: user.username })

    } catch (err) {
        res.status(400).json(
            {
                message: "Server error"
            }
        )
        console.log(err);
    }
}

export const loginUser = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const { password } = req.body;

        if (!email || email.length < 5)
            return res.status(400).json({ message: "Incorrect email format" });
        if (!password || password.length < 8)
            return res.status(400).json({ message: "Password min 8 characters" });

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Incorrect email or password" });
        }
        const isMatchPass = await compareBcryPassword(password, user.password);
        if (!isMatchPass) {
            return res.status(400).json({ message: "Incorrect email or password" });
        }

        res.status(200).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            token: genToken(user._id)
        })
        notifyActivity({ event: 'user_logged_in', username: user.username })

    } catch (err) {
        res.status(400).json(
            {
                message: "Server error"
            }
        )
        console.log(err);
    }
}

export const getMe = async (req, res) => {
    /* #swagger.security = [{ "bearerAuth": [] }] */
    try {
        res.status(200).json({ user: req.user });
    } catch (err) {
        res.status(500).json({ message: "Something went wrong", error: err.message });
    }
};
