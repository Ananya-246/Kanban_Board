import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { validationResult} from "express-validator";

export const signup = async (req, res) => {
    try{
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({errors: errors.array()});
        }
        const {name, email, password} = req.body;

        const userExists = await User.findOne({email});
        if(userExists){
            return res.status(400).json({message: 'User already exists'});
        }

        const user = await User.create({
            name,
            email,
            password
        });

        if(user){
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id)
            });
        }else{
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const login = async (req, res) => {
    try{
        const {email, password} = req.body;

        const user = await User.findOne({email}).select('+password');

        if(user && (await user.matchPassword(password))){
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                token: generateToken(user._id)
            });
        }else{
            res.status(401).json({ message: 'Invalid email or password' });
        }
    }catch(error){
        res.status(500).json({ message: error.message });
    }
};

export const getMe = async (req, res) => {
    try{
        const user =await User.findById(req.user._id);
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email
        });
    }catch(error){
        return res.status(500).json({message: error.message});
    }
};


