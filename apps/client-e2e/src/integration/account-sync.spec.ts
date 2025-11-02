describe('Account Sync', () => {
  beforeEach(() => {
    cy.login(); // Assuming a custom command for login
    cy.visit('/account-sync');
  });

  it('should display the account sync page', () => {
    cy.contains('h1', 'Account Synchronization');
  });

  it('should display the add account sync form', () => {
    cy.get('gf-add-account-sync').should('be.visible');
  });

  it('should display the account sync list', () => {
    cy.get('gf-account-sync-list').should('be.visible');
  });

  it('should allow adding a new account sync', () => {
    cy.get('gf-add-account-sync').within(() => {
      cy.get('select[name="providerId"]').select('sample-provider');
      cy.get('input[name="syncFrequency"]').type('daily');
      cy.get('button[type="submit"]').click();
    });

    cy.get('gf-account-sync-list').within(() => {
      cy.contains('li', 'sample-provider - daily - active');
    });
  });
});
