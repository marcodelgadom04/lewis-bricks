import { useSearchStore } from './search-store';

describe('search store', () => {
  it('conserva busqueda y filtro entre pantallas', () => {
    useSearchStore.getState().setQuery('10305');
    useSearchStore.getState().setType('SET');
    expect(useSearchStore.getState()).toMatchObject({ query: '10305', type: 'SET' });
  });
});
