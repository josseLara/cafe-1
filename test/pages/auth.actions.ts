import { expect, Page } from "@playwright/test";

export class AuthActions {
    static async loginToPayload(page: Page): Promise<void> {
        await page.goto('http://localhost:3000/login');
        
        // Es mejor usar fill directamente para evitar clicks manuales acelerados
        await page.locator('input[type="email"]').fill('admin@ejemplo.com'); 
        await page.locator('input[type="password"]').fill('tu_password_aqui'); // Asegúrate de rellenar la contraseña si falta

        await page.getByRole('button', { name: 'Iniciar Sesión' }).click();
        
        // 1. Esperamos el texto de bienvenida
        await expect(page.locator('body')).toContainText('Bienvenido al panel de administración del bar');
        
    }
}