// client/tests/book-test.js
import { Selector } from 'testcafe';

fixture('Book Management System')
    .page('http://localhost:8080');

test('Page loads and displays books', async t => {
    await t
        .expect(Selector('h1').innerText).contains('Book Management System')
        .expect(Selector('.book-card').exists).ok({ timeout: 5000 });
});

test('Search functionality works', async t => {
    await t
        .typeText('#searchInput', 'Gatsby')
        .click('#searchBtn')
        .expect(Selector('.book-title').innerText).contains('Gatsby');
});

test('Add book form exists', async t => {
    await t
        .expect(Selector('#addBookForm').exists).ok()
        .expect(Selector('#title').exists).ok()
        .expect(Selector('#author').exists).ok();
});

test('Clear search works', async t => {
    await t
        .typeText('#searchInput', 'test')
        .click('#clearSearch')
        .expect(Selector('#searchInput').value).eql('');
});