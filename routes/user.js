const express = require("express");
const router = express.Router();

const prisma = require("../prisma");
const upload = require('../config/multer');
const handleUpload = require('../middleware/handleUpload');
const isAuthenticated = require('..//middleware/isAuthenticated');
/**
 * @swagger
 * tags:
 *   - name: User
 *     description: User Routes
 */

/**
 * @swagger
 * /update:
 *   get:
 *     summary: Renders the user profile update form
 *     tags:
 *       - User
 *     security:
 *       - auth:
 *         - user
 *     responses:
 *       200:
 *         description: User profile update form rendered successfully
 *       401:
 *         description: Unauthorized access
 *       500:
 *         description: Server error
 */
router.get('/update', isAuthenticated, (req, res) => {
    res.render('updateProfile', {user: req.user})
})

/**
 * @swagger
 * /profile:
 *   get:
 *     summary: Displays user profile with trips and posts
 *     tags:
 *       - User
 *     security:
 *       - auth:
 *         - user
 *     responses:
 *       200:
 *         description: User profile rendered successfully
 *       401:
 *         description: Unauthorized access
 *       500:
 *         description: Server error
 */
router.get("/", isAuthenticated, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const trips = await prisma.trip.findMany({
            where: {
                userId: userId,
            },
            include: {
                post: {
                    include: {
                        location: true
                    }
                }
            }
        });

        const owner = true;

        res.render("profile", {
            user: req.user,
            trips: trips,
            owner: owner,
        });
    } catch (e) {
        next(e);
    }
});

/**
 * @swagger
 * /profile/:userId:
 *   get:
 *     summary: Displays another user's profile with trips and posts
 *     tags:
 *       - User
 *     parameters:
 *       - in: path
 *         name: userId
 *         type: string
 *         required: true
 *         description: ID of the user whose profile to display
 *     security:
 *       - auth:
 *         - user
 *     responses:
 *       200:
 *         description: Other user's profile rendered successfully
 *       401:
 *         description: Unauthorized access
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/:userId", isAuthenticated, async (req, res, next) => {
    try {
        if (req.params.userId === req.user.id) {   // Tu propio perfil se ve en /user
            return res.redirect("/user");
        }

        const user = await prisma.user.findUnique({  //RECOGE EL USUARIO CON EL ID DEL URL
            where: {
                id: req.params.userId,
            }
        })
        if (!user) {
            return res.status(404).send('Usuario no encontrado. <a href="/trip/social">Volver</a>');
        }

        const trips = await prisma.trip.findMany({   //RECOGE SUS VIAJES
            where: {
                userId: req.params.userId,
            },
            include: {
                post: {
                    include: {
                        location: true
                    }
                }
            }
        })

        res.render("profile", {
            user: user,
            trips: trips,
            owner: false,
        });
    } catch (e) {
        next(e);
    }
});

/**
 * @swagger
 * /update:
 *   put:
 *     summary: Updates user profile information
 *     tags:
 *       - User
 *     security:
 *       - auth:
 *         - user
 *     requestBody:
 *       required: true
 *       description: User profile information to be updated
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username: 
 *                 type: string
 *               email:
 *                 type: string
 *             required: 
 *               - username
 *               - email
 *     responses:
 *       200:
 *         description: User profile updated successfully
 *       401:
 *         description: Unauthorized access
 *       400:
 *         description: Invalid request body
 *       500:
 *         description: Server error
 */
router.put('/update', isAuthenticated, upload.single('photo'), async (req, res) => {
    try {
        const data = {};
        if (req.body.username) data.username = req.body.username;
        if (req.body.email) data.email = req.body.email;

        if (req.file) {   // La foto es opcional: se puede cambiar el nombre o el email sin subir otra
            const b64 = Buffer.from(req.file.buffer).toString("base64");
            let dataURI = "data:" + req.file.mimetype + ";base64," + b64;

            const cldRes = await handleUpload(dataURI);
            data.photo = cldRes.secure_url;
        }

        await prisma.user.update({
            where: {
                id: req.user.id,
            },
            data: data,
        });
        res.redirect('/user');
    } catch (error) {
        console.log(error);
        res.redirect('/user');
    }
});

/**
 * @swagger
 * /delete:
 *   delete:
 *     summary: Deletes a user and all associated trips, posts, and comments.
 *     tags:
 *       - User
 *     security:
 *       - auth:
 *         - user
 *     responses:
 *       200:
 *         description: User associated trips, posts and comments deleted successfully
 *         redirect: /user
 *       401:
 *         description: Unauthorized access
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.delete("/delete", isAuthenticated, async (req, res) => {
    try {
        const userId = req.user.id;   // Recoge el ID del usuario que se va a eliminar

        const postsToDelete = await prisma.post.findMany({   // Busca todos los posts de los viajes del usuario
            where: {
                trip: { userId: userId }
            }
        });
        const postIds = postsToDelete.map((post) => post.id);

        // Borra todo en una transacción: ubicaciones, comentarios (los de sus posts y los que escribió en posts ajenos),
        // posts, viajes y el propio usuario
        await prisma.$transaction([
            prisma.location.deleteMany({ where: { postId: { in: postIds } } }),
            prisma.comment.deleteMany({ where: { OR: [{ postId: { in: postIds } }, { userId: userId }] } }),
            prisma.post.deleteMany({ where: { id: { in: postIds } } }),
            prisma.trip.deleteMany({ where: { userId: userId } }),
            prisma.user.delete({ where: { id: userId } }),
        ]);

        // Cierra la sesión: el usuario ya no existe
        req.logout(() => res.redirect('/auth/login-page'));
    } catch (e) {
        console.log(e);
        res.status(500).send('Error al borrar la cuenta. <a href="/user">Volver</a>');
    }
})

module.exports = router;