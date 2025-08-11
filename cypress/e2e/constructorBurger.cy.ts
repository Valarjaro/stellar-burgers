describe('Тесты для страницы конструктора бургера', () => {
  beforeEach(() => {
    cy.intercept('GET', 'api/ingredients', { fixture: 'ingredients' });
    cy.visit('/');
  });

  it('Должен отображать список ингредиентов', () => {
    cy.contains('Краторная булка N-200i').should('exist');
    cy.contains('Биокотлета из марсианской Магнолии').should('exist');
  });

  describe('Тест работы модального окона ингредиента', () => {
    it('Открытие модального окна ингредиента', () => {
      cy.contains('li', 'Краторная булка N-200i').find('a').click();
      // проверяем, что модальное окно видимо и содержит нужные заголовки
      cy.get('[data-cy=modal]').should('be.visible');
      cy.get('[data-cy=modal]').contains('h3', 'Детали ингредиента');
      cy.get('[data-cy=modal]').contains('h3', 'Краторная булка N-200i');
    });

    it('Закрытие по клику на крестик', () => {
      cy.contains('li', 'Краторная булка N-200i').find('a').click();

      cy.get('[data-cy=modal]')
        .find('[data-cy=closeButton]')
        .click();

      // проверка исчезновения модального окна 
      cy.get('[data-cy=modal]').should('not.exist');
    });

    it('Закрытие по клику на оверлей', () => {
      cy.contains('li', 'Краторная булка N-200i').find('a').click();
      cy.get('[data-cy=closeOverlay]').click({ force: true });
      
      // проверка исчезновения модального окна 
      cy.get('[data-cy=modal]').should('not.exist');
    });
  });

  describe('Добавление ингредиентов из списка в конструктор', () => {
    it('Добавление булки и начинки', () => {
      // поиск ингредиента по тексту и клик на кнопку "Добавить"
      cy.contains('li', 'Краторная булка N-200i').find('button').click();
      cy.contains('li', 'Биокотлета из марсианской Магнолии')
        .find('button')
        .click();
      
      // проверяем, что ингредиенты появились в конструкторе
      cy.get('[data-cy=bunTop]').contains('span', 'Краторная булка N-200i').should('exist');
      cy.get('[data-cy=ingredients]').contains('span', 'Биокотлета из марсианской Магнолии').should('exist');
      cy.get('[data-cy=bunBottom]').contains('span', 'Краторная булка N-200i').should('exist');
    });
  });

  describe('Создание заказа', () => {
    beforeEach(() => {
      // мокируем данные пользователя и успешный ответ на создание заказа
      cy.intercept('GET', 'api/auth/user', { fixture: 'user' });
      cy.intercept('POST', 'api/orders', { fixture: 'order' });

      // устанавливаем моковые данные для авторизации
      window.localStorage.setItem('refreshToken', 'mockRefreshToken');
      cy.setCookie('accessToken', 'mockAccessToken');
    });

    it('Создать заказ', () => {
      // добавление ингредиента в конструктор
      cy.contains('li', 'Флюоресцентная булка R2-D3').find('button').click();
      cy.contains('li', 'Биокотлета из марсианской Магнолии').find('button').click();
      cy.contains('li', 'Мясо бессмертных моллюсков Protostomia').find('button').click();
      
      // оформление заказа
      cy.contains('button', 'Оформить заказ').click();
      
      // проверка, появления модального окна с номером заказа
      cy.get('[data-cy=modal]').contains('h2', '86219');
      
      // поиск кнопки закрытия внутри модального окна
      cy.get('[data-cy=modal]')
        .find('[data-cy=closeButton]')
        .click();
      
      // проверка исчезновения модального окна
      cy.get('[data-cy=modal]').should('not.exist');

      // проверка очистки конструктора после успешного заказа
      cy.get('[data-cy=bunTopNotExist]').should('exist');
      cy.get('[data-cy=ingredientsNotExist]').should('exist');
      cy.get('[data-cy=bunBottomNotExist]').should('exist');
    });

    afterEach(() => {
      // очистка кукис и стора после теста для изоляции
      cy.clearCookies();
      cy.clearLocalStorage();
    });
  });
});
