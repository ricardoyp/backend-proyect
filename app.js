require('dotenv').config();                       // Carga las variables del archivo .env en local

const express = require("express");

const app = express();
const port = process.env.PORT || 3000;            // Render (y otros hostings) asignan el puerto por variable de entorno
const isProduction = process.env.NODE_ENV === 'production';

const swaggerJsDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const { create } = require('express-handlebars');
const hbs = create({
  extname: 'hbs', 
  defaultLayout: 'main', 
  partialsDir: 'views/partials',
  helpers: require('./utils/helpers')
});

const session = require('express-session'); 
const passport = require('passport'); 

const morgan = require('morgan');                   // Reinicia el servidor 
const flash = require('connect-flash');             // Manda mensajes flash
const methodOverride = require('method-override')   // Usar Put y Delete en formularios


if (isProduction) {
    app.set('trust proxy', 1);                    // Render sirve la app detrás de un proxy HTTPS
}

app.use(morgan('dev'));
app.use(session({
    secret: process.env.SESSION_SECRET || 'clave_solo_para_desarrollo',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: isProduction,                     // En producción la cookie de sesión solo viaja por HTTPS
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7           // 7 días
    }
}));

app.use(express.json());                          // Para poder usar datos que se envian en el cuerpo de la solicitud (req.body)
app.use(express.urlencoded({ extended: true }));  // Para poder interpretar y analizar datos enviados desde formularios HTML

app.use(passport.initialize());
app.use(passport.session()); 

app.use(flash()); 
app.use(express.static('public')); 
app.use(methodOverride('_method'))                // Para poder usar metodos(PUT - DELETE) en formularios

app.engine('hbs', hbs.engine);
app.set('view engine', 'hbs');
app.set('views', './views');

require('./config/passport'); 
require('./config/cloudinary'); 
require('./config/multer'); 

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "My API",
      version: "1.0.0",
      description: "WorldWander",
    },
  },
  apis: ["./routes/*.js"], // paths to files containing Swagger annotations
};
const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use("/", require("./routes"));

// Página no encontrada
app.use((req, res) => {
    res.status(404).send('Página no encontrada. <a href="/">Volver al inicio</a>');
});

// Errores no controlados: se registran y se responde sin tumbar el servidor
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send('Algo ha fallado en el servidor. <a href="/">Volver al inicio</a>');
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});