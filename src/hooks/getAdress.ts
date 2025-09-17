import { YANDEX_API } from "./getApi";

export async function getAddress(coords: [number, number]) {
  const [lat, lon] = coords; // siz yuborgan [lat, lon]
  const apiKey = YANDEX_API // .env faylda saqlang

  const response = await fetch(
    `https://geocode-maps.yandex.ru/1.x/?apikey=${apiKey}&format=json&geocode=${lon},${lat}&lang=uz_UZ`
  );

  const data = await response.json();

  const address =
    data.response.GeoObjectCollection.featureMember[0]?.GeoObject?.metaDataProperty?.GeocoderMetaData?.text;

  return address || "Manzil topilmadi";
}

// Foydalanish
