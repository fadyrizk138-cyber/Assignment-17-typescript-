import { generateEncryption, generateDecryption, generateHash, compareHash } from "../utils/Security";

export class SecurityService {

    constructor() {

    }

    generateHash = generateHash
    compareHash = compareHash

    generateEncryption = generateEncryption
    generateDecryption = generateDecryption
}