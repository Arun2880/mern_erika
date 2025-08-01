import { Router } from "express";
import { registerUser,userLogin,userLogout,getCurrentUser, forgotUserPassword, resetPassword, getAllProducts, getUserbyId, debugUserCookies, getAllProds, getValuePacks } from "../controllers/user.controller.js";
import { verifyUserJWT } from "../middlewares/userAuth.middleware.js";

const router= Router()


router.route('/registeruser').post(registerUser)
router.route('/userlogin').post(userLogin)
router.route('/userlogout').get(verifyUserJWT,userLogout)
router.route('/getcurrentuser').get(verifyUserJWT,getCurrentUser)
router.route('/forgotuserpassword').post(forgotUserPassword)
router.route('/resetuserpassword').post(resetPassword)
router.route('/getallproducts').get(getAllProducts)
router.route('/getallprods').get(getAllProds)
router.route('/getvaluepacks').post(getValuePacks)
router.route('/getuserbyid').post(getUserbyId)
router.route('/debug-cookies').get(debugUserCookies)



export default router