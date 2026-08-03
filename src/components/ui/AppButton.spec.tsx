import { fireEvent, render } from '@testing-library/react-native';
import { AppButton } from './AppButton';

describe('AppButton', () => {
  it('expone un boton accesible y ejecuta una sola accion por pulsacion', async () => {
    const onPress = jest.fn();
    const screen = await render(
      <AppButton title="Agregar al inventario" onPress={onPress} />,
    );

    await fireEvent.press(screen.getByText('Agregar al inventario'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('bloquea la accion mientras esta cargando', async () => {
    const onPress = jest.fn();
    const screen = await render(
      <AppButton title="Guardar" onPress={onPress} loading />,
    );

    await fireEvent.press(screen.getByLabelText('Guardar'));

    expect(onPress).not.toHaveBeenCalled();
  });
});
