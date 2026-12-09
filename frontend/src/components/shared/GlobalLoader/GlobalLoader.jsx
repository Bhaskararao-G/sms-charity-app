import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import axios from "axios";
import { Spinner } from "react-bootstrap";
import "./GlobalLoader.css";

const GlobalLoaderContext = createContext(null);

export const useGlobalLoader = () => useContext(GlobalLoaderContext);

export default function GlobalLoaderProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const activeRequests = useRef(0);

  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        config.__globalLoaderTracked = true;

        activeRequests.current += 1;
        setLoading(true);

        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => {
        if (response.config.__globalLoaderTracked) {
          activeRequests.current = Math.max(
            0,
            activeRequests.current - 1
          );
          setLoading(activeRequests.current > 0);
        }

        return response;
      },
      (error) => {
        if (error.config?.__globalLoaderTracked) {
          activeRequests.current = Math.max(
            0,
            activeRequests.current - 1
          );
          setLoading(activeRequests.current > 0);
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, []);

  return (
    <GlobalLoaderContext.Provider value={{ loading, setLoading }}>
      {children}

      {loading && (
        <div className="global-loader-overlay">
          <div className="global-loader-content">
            <Spinner animation="border" role="status" />
            <span>Loading...</span>
          </div>
        </div>
      )}
    </GlobalLoaderContext.Provider>
  );
}