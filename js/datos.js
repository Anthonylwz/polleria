/* =========================================================
   LA CHACRA · DATOS DEL NEGOCIO
   Este es el único archivo que hay que editar para cambiar
   platos, precios, teléfono u horarios.

   Cada plato:
     id        nombre corto sin espacios (sale en el enlace)
     cat       una de las categorías de abajo
     nombre, precio, texto
     foto      nombre del archivo en imagenes/platos/ (sin tamaño)
     grande    true si existe también la versión -800.webp
     opciones  (opcional) tamaños con su propio precio
   ========================================================= */

const NEGOCIO = {
  nombre: "La Chacra",
  whatsapp: "51902871820",
  telefono: "+51 902 871 820",
  coordenadas: `12°04'12.1"S 75°12'11.2"W`,
  mapa: "https://www.google.com/maps/dir/?api=1&destination=-12.070028,-75.203111",
  zona: "America/Lima",
  // Domingo es el primero. Horas en formato 24 h.
  horario: [
    { abre: 10, cierra: 21 }, // domingo
    { abre: 10, cierra: 22 }, // lunes
    { abre: 10, cierra: 22 }, // martes
    { abre: 10, cierra: 22 }, // miércoles
    { abre: 10, cierra: 22 }, // jueves
    { abre: 10, cierra: 23 }, // viernes
    { abre: 10, cierra: 23 }  // sábado
  ]
};

const CATEGORIAS = [
  { id: "pollos",      nombre: "Pollos a la brasa" },
  { id: "parrillas",   nombre: "Parrillas" },
  { id: "salchipapas", nombre: "Salchipapas" },
  { id: "chifa",       nombre: "Chifa" },
  { id: "bebidas",     nombre: "Bebidas" },
  { id: "calientes",   nombre: "Bebidas calientes" }
];

const PLATOS = [
  // ---------- Pollos a la brasa ----------
  { id: "pollo_entero", cat: "pollos", nombre: "Pollo Entero a la Brasa", precio: 44, foto: "pollo-entero",
    texto: "Nuestro jugoso pollo entero marinado en hierbas secretas y cocido a la perfección en brasas de leña. Incluye papas fritas crocantes y ensalada fresca." },
  { id: "mostrito", cat: "pollos", nombre: "Mostrito", precio: 16, foto: "mostrito",
    texto: "La combinación perfecta de 1/4 de pollo a la brasa con una generosa porción de arroz chaufa. Incluye papas y cremas." },
  { id: "mostrito_1/4", cat: "pollos", nombre: "Mostrito 1/4 Pollo", precio: 16, foto: "mostrito",
    texto: "La combinación perfecta de 1/4 de pollo a la brasa con una generosa porción de arroz chaufa. Incluye papas y cremas." },

  // ---------- Parrillas ----------
  { id: "parrillas", cat: "parrillas", nombre: "Parrilla Familiar", precio: 24, foto: "parrilla", grande: true,
    texto: "Una selección premium de nuestras mejores carnes: churrasco, anticuchos, chorizo y mollejitas, acompañados de papas y choclo a la parrilla." },
  { id: "chori_brasa", cat: "parrillas", nombre: "Chori-Brasa", precio: 15, foto: "chori-brasa", grande: true,
    texto: "Chorizo artesanal a la brasa con papas fritas doradas y ensalada. ¡Un clásico con nuestro toque especial!" },
  { id: "salchi_brasa", cat: "parrillas", nombre: "Salchi-Brasa", precio: 15, foto: "salchi-brasa", grande: true,
    texto: "Trozos de hot-dog ahumado con el inconfundible sabor de la brasa, servido sobre una cama de papas fritas." },

  // ---------- Salchipapas ----------
  { id: "salchipapa_simple", cat: "salchipapas", nombre: "Salchipapa Simple", precio: 10, foto: "salchipapa-simple",
    texto: "El clásico de siempre: papas fritas crujientes y hot-dog en rodajas. Ideal para calmar el antojo." },
  { id: "salchipapa_especial", cat: "salchipapas", nombre: "Salchipapa Especial", precio: 12, foto: "salchipapa-especial",
    texto: "Nuestra salchipapa simple mejorada con huevo frito y queso derretido. ¡Una delicia!" },
  { id: "salchipapa_extrema", cat: "salchipapas", nombre: "Salchipapa Extrema", precio: 10, foto: "salchipapa-extrema",
    texto: "Para los más exigentes: salchipapa con hot-dog, chorizo a la brasa, huevo y queso. ¡Un festín!" },

  // ---------- Chifa ----------
  { id: "chaufa_pollo", cat: "chifa", nombre: "Chaufa de Pollo", precio: 10, foto: "chaufa", grande: true,
    texto: "" }, // La web anterior no tenía descripción para este plato

  // ---------- Bebidas ----------
  { id: "chicha_morada", cat: "bebidas", nombre: "Jarra de Chicha Morada", precio: 8, foto: "chicha",
    texto: "Refrescante chicha morada preparada de forma artesanal con maíz morado seleccionado, piña, manzana y un toque de canela y clavo.",
    opciones: [ { nombre: "1 litro", precio: 8 }, { nombre: "1/2 litro", precio: 4 }, { nombre: "Vaso", precio: 2 } ] },
  { id: "limonada_americana", cat: "bebidas", nombre: "Limonada Americana", precio: 9, foto: "limonada-americana", grande: true,
    texto: "Limonada clásica con un toque de jarabe de goma y hielo frappé. La compañera perfecta.",
    opciones: [ { nombre: "1 litro", precio: 9 }, { nombre: "1/2 litro", precio: 5 }, { nombre: "Vaso", precio: 3 } ] },
  { id: "maracu_mango", cat: "bebidas", nombre: "Jugo Maracuyá y Mango", precio: 12, foto: "maracu-mango",
    texto: "Una explosión tropical de sabores con la acidez del maracuyá y el dulzor del mango.",
    opciones: [ { nombre: "1 litro", precio: 12 }, { nombre: "1/2 litro", precio: 6 }, { nombre: "Vaso", precio: 3 } ] },
  { id: "limonada_fresa", cat: "bebidas", nombre: "Limonada Fresa", precio: 12, foto: "limonada-fresa",
    texto: "Nuestra deliciosa limonada ahora con pulpa de fresas frescas. ¡Te encantará!",
    opciones: [ { nombre: "1 litro", precio: 12 }, { nombre: "1/2 litro", precio: 6 }, { nombre: "Vaso", precio: 3 } ] },
  // CONFIRMAR: la web anterior ponía la de 1.5 L a S/ 9 en el precio y a S/ 11 en la descripción.
  // Se conserva S/ 9, que es lo que cobraba el carrito.
  { id: "gaseosas", cat: "bebidas", nombre: "Gaseosa familiar", precio: 9, foto: "gaseosas", grande: true,
    texto: "Elige tu gaseosa favorita en formato familiar para acompañar tu pedido.",
    opciones: [ { nombre: "1.5 L", precio: 9 }, { nombre: "2.5 L", precio: 13 }, { nombre: "3 L", precio: 15 } ] },
  { id: "gaseosas_personales", cat: "bebidas", nombre: "Gaseosa personal", precio: 5, foto: "gaseosas-personales", grande: true,
    texto: "Tu gaseosa preferida en botella personal. ¡Bien helada!",
    opciones: [ { nombre: "Gordita", precio: 5 }, { nombre: "Descartable", precio: 3.5 }, { nombre: "Personal", precio: 2 } ] },

  // ---------- Bebidas calientes ----------
  { id: "taza_cafe", cat: "calientes", nombre: "Café Caliente", precio: 3, foto: "cafe",
    texto: "Café pasado recién hecho para empezar o terminar tu día." },
  { id: "taza_coca", cat: "calientes", nombre: "Mate de Coca", precio: 2.5, foto: "coca",
    texto: "Infusión tradicional andina, ideal para la digestión." },
  { id: "taza_te", cat: "calientes", nombre: "Té Caliente", precio: 2.5, foto: "te", grande: true,
    texto: "Un té clásico para reconfortar el alma." },
  { id: "taza_anis", cat: "calientes", nombre: "Anís", precio: 2.5, foto: "anis",
    texto: "Infusión de anís, perfecta después de una buena comida." },
  { id: "taza_manzanilla", cat: "calientes", nombre: "Manzanilla", precio: 2.5, foto: "manzanilla",
    texto: "Infusión relajante de manzanilla para cualquier momento." }
];

// Enlaces antiguos que deben seguir funcionando
const ALIAS = { taza_mate: "taza_coca", taza_manazanilla: "taza_manzanilla" };

// Platos que giran en la portada (necesitan su foto -giro.webp)
const GIRO = ["pollo_entero", "parrillas", "chori_brasa", "mostrito", "salchi_brasa", "chaufa_pollo"];
