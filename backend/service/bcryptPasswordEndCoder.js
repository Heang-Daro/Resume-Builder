import bcrypt from 'bcryptjs'
export const genBcryptPassword = async(password)=>{
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password,salt);
}
export const compareBcryPassword= async(password,bcryptPassword)=>{
    return await bcrypt.compare(password,bcryptPassword)?true:false;
}