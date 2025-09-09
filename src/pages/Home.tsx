import { YMaps, Map, Placemark } from "react-yandex-maps";
import "../index.css";

const Home = () => {
  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      {/* Yandex Map */}
      <YMaps>
        <Map
          defaultState={{ center: [41.3111, 69.2797], zoom: 12 }}
          width="100%"
          height="100%"
        >
          <Placemark geometry={[41.3111, 69.2797]} />
        </Map>
      </YMaps>

      {/* Footer ustida chiqadi */}
      <footer className="bg-gray-800 p-2 absolute bottom-2  " >
       <h1>Salom</h1>
      </footer>
    </div>
  );
};

export default Home;
