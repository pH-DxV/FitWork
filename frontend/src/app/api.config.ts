import { environment } from '../environments/environment';

/** Endereço do back-end Quarkus (resolvido por ambiente via fileReplacements). */
export const API_URL = environment.apiUrl;
