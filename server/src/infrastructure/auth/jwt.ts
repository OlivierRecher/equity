import jwt from 'jsonwebtoken';

function getSecret(): string {
    const secret = process.env['JWT_SECRET'];
    if (!secret) {
        throw new Error('JWT_SECRET environment variable is required. Set it in your .env file.');
    }
    return secret;
}

const SECRET: string = getSecret();
const EXPIRES_IN = '30d';

interface JwtPayload {
    userId: string;
    email: string;
}

export function signToken(payload: JwtPayload): string {
    return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN, algorithm: 'HS256' });
}

export function verifyToken(token: string): JwtPayload {
    // Pin the algorithm so a token can't force verification with "none" or an
    // unexpected algorithm (algorithm-confusion / none-alg attacks).
    return jwt.verify(token, SECRET, { algorithms: ['HS256'] }) as JwtPayload;
}
