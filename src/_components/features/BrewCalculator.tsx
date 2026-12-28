export default function BrewCalculator() {
  return (
    <div class="brew-calculator" data-pagefind-ignore>
      <label class="brew-calculator__field">
        <span class="brew-calculator__label">target volume (ml)</span>
        <input
          type="number"
          id="coffee-input"
          value="500"
          step="50"
          class="input-base brew-calculator__input"
        />
      </label>

      <div class="brew-calculator__list">
        <div class="brew-calculator__row">
          <span class="brew-calculator__row-label">coffee</span>
          <span class="brew-calculator__row-value">
            <span id="out-coffee">32.5</span>g
          </span>
        </div>
        <div class="brew-calculator__row">
          <span class="brew-calculator__row-label">ice (40%)</span>
          <span class="brew-calculator__row-value">
            <span id="out-ice">200</span>g
          </span>
        </div>
        <div class="brew-calculator__row">
          <span class="brew-calculator__row-label">hot water (60%)</span>
          <span class="brew-calculator__row-value">
            <span id="out-hot">300</span>g
          </span>
        </div>
        <div class="brew-calculator__row brew-calculator__row--bloom">
          <span class="brew-calculator__row-label">bloom water</span>
          <span class="brew-calculator__row-value">
            <span id="out-bloom">97</span>g
          </span>
        </div>
      </div>
    </div>
  );
}
