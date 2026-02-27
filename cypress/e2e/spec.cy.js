describe('Pruebas automatizadas en SauceDemo con Cypress', () => {
  const usuarios = [
    "standard_user", "locked_out_user", "problem_user",
    "performance_glitch_user", "error_user", "visual_user"
  ];
  const password = "secret_sauce";

  usuarios.forEach((usuario) => {
    it(`Prueba de flujo para el usuario: ${usuario}`, () => {
      // Entrar a la página
      cy.visit('https://www.saucedemo.com/');

      // Login
      cy.get('#user-name').clear().type(usuario);
      cy.get('#password').clear().type(password);
      cy.get('#login-button').click();

      // Validar dinámicamente si el usuario entró o se quedó bloqueado
      cy.get('body').then(($body) => {
        // Si aparece el mensaje de error (locked_out_user u otro problema de login)
        if ($body.find('[data-test="error"]').length > 0) {
          cy.log(`LOG: El usuario ${usuario} no pudo iniciar sesión.`);
          cy.screenshot(`${usuario}_login_error`);
          return; // Termina la prueba para este usuario aquí
        }

        // Si logró entrar, buscar los botones de agregar al carrito
        cy.get('.btn_inventory').then(($botones) => {
          // Asegurarnos de no intentar hacer clic en más botones de los que existen
          const totalAgregar = Math.min(4, $botones.length);
          for (let i = 0; i < totalAgregar; i++) {
            cy.wrap($botones[i]).click();
          }
          cy.log(`LOG: ${totalAgregar} artículos agregados al carrito exitosamente.`);
        });

        // Entrar al carrito y tomar captura de pantalla de los resultados
        cy.get('.shopping_cart_link').click();
        cy.screenshot(`${usuario}_carrito`);

        // Desplegar el menú y cerrar sesión
        cy.get('#react-burger-menu-btn').click();
        cy.get('#logout_sidebar_link').click();
      });
    });
  });
});