// Ember & Ebb — mouse and keyboard input. The whole game is playable
// either way: click cards and berths, or 1-7 / arrows / Enter / Space.

export function attachInput(root, actions) {
  root.addEventListener('click', (event) => {
    const actionButton = event.target.closest('[data-action]');
    if (actionButton && !actionButton.disabled) {
      actions.onAction(actionButton.dataset.action);
      return;
    }
    const handCard = event.target.closest('[data-hand-index]');
    if (handCard) {
      actions.onHandCard(Number(handCard.dataset.handIndex));
      return;
    }
    const creature = event.target.closest('[data-berth-creature]');
    if (creature) {
      const [side, index] = creature.dataset.berthCreature.split(':');
      actions.onCreature(side, Number(index));
      return;
    }
    const berth = event.target.closest('[data-berth]');
    if (berth) {
      const [side, index] = berth.dataset.berth.split(':');
      actions.onBerth(side, Number(index));
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key >= '1' && key <= '7') {
      actions.onNumberKey(Number(key) - 1);
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      actions.onMoveBerthFocus(-1);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      actions.onMoveBerthFocus(1);
    } else if (key === 'Enter') {
      event.preventDefault();
      actions.onConfirm();
    } else if (key === ' ') {
      event.preventDefault();
      actions.onEndTurnKey();
    } else if (key === 'f' || key === 'F') {
      actions.onAttackAllKey();
    } else if (key === 'm' || key === 'M') {
      actions.onMuteKey();
    } else if (key === 'Escape') {
      actions.onCancel();
    }
  });
}
