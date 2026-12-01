const {
  TIME_MONTH,
  TIME_YEAR,
} = require('../config/constants');

const {
  getDaysApart,
  getMonthsToYears,
  getYearsToMonths,
} = require('../lib/date');
const { toNumeral } = require('../lib/number');
const { sortDateStartDescending } = require('../lib/sorting');

const Base = require('./shared/base');

const CityOfficeTermsTable = require('../services/tables/city-office-terms');

class CityOfficeTerm extends Base {
  static table = CityOfficeTermsTable;

  static collect(results) {
    return results.sort(sortDateStartDescending).reduce((collected, current, i) => {
      if (i > 0) {
        const previous = collected.at(-1);

        if (current.isConsecutiveWithTerm(previous) && current.isSameOfficeAsTerm(previous)) {
          previous.addTerm(current);

          if (previous.hasElection()) {
            previous.addElection(current);
          }
        } else {
          collected.push(current);
        }
      } else {
        collected.push(current);
      }

      return collected;
    }, []);
  }

  cityOffice = null;
  election = null;
  elections = [];

  configureOtherValues() {
    super.terms = [];

    this.setTerm();
  }

  setCityOffice(cityOffice) {
    this.cityOffice = cityOffice;
  }

  setElection(election) {
    this.election = election;
    this.elections.push(election);
  }

  setTerm() {
    let number = this.getData('duration_number');

    if (this.getData('duration_unit') === TIME_YEAR) {
      number = getYearsToMonths(this.getData('duration_number'));
    }

    this.terms.push({
      dates: {
        start: this.getData('date_start'),
        end: this.getData('date_end'),
        endActual: this.getData('date_end_actual'),
        endReason: this.getData('date_end_reason'),
      },
      number,
      unit: TIME_MONTH,
    });
  }

  addElection(term) {
    this.elections = [].concat(this.elections, term.elections);
  }

  addTerm(term) {
    this.terms = [].concat(this.terms, term.terms);
  }

  adapt(result) {
    const otherValues = {
      dateEnd: this.readableDateEnd,
      dateEndActual: this.readableDateEndActual,
      dateEndReason: this.readableDateEndReason,
      dateStart: this.readableDateStart,
      tenure: this.tenure,
      termLengths: this.readableTermLengths,
      id: this.id,
      raw: {
        dateStart: this.dateStart,
        dateEnd: this.dateEnd,
      },
    };

    if (this.hasCityOffice()) {
      otherValues.office = this.cityOffice.adapted;
    }

    if (this.hasElections()) {
      otherValues.elections = this.elections.map(e => e.adapted);
    }

    return this.adaptResult(result, otherValues);
  }

  hasCityOffice() {
    return this.cityOffice !== null;
  }

  hasElection() {
    return this.election !== null;
  }

  hasElections() {
    return this.elections.length > 0;
  }

  isConsecutiveWithTerm(term) {
    const daysApart = getDaysApart(this.dateEnd, term.dateStart);

    return daysApart === 1;
  }

  isCurrent() {
    const dateStart = new Date(this.dateStart);
    const dateEnd = new Date(this.dateEnd);
    const now = new Date();

    return dateStart < now && dateEnd > now;
  }

  isSameOfficeAsTerm(term) {
    return this.cityOffice?.id === term.cityOffice?.id;
  }

  wasReelected() {
    return this.terms.length > 1;
  }

  endedEarly() {
    return this.dateEndActual !== null && (this.died() || this.resigned());
  }

  resigned() {
    return this.dateEndReason === 'resignation';
  }

  died() {
    return this.dateEndReason === 'death';
  }

  get dateStart() {
    return this.terms.map(term => term.dates.start).reverse().at(0);
  }

  get dateEnd() {
    return this.terms.map(term => term.dates.endActual || term.dates.end).reverse().at(-1);
  }

  get dateEndActual() {
    return this.terms.map(term => term.dates.endActual).reverse().at(-1);
  }

  get dateEndReason() {
    return this.terms.map(term => term.dates.endReason).reverse().at(-1);
  }

  get electionHistory() {
    return this.elections.map(election => election.adapted);
  }

  get electionYears() {
    return [...this.elections].reverse().map(election => election.year);
  }

  get id() {
    return this.getData('id');
  }

  get readableDateStart() {
    return this.constructor.readableDate(this.dateStart);
  }

  get readableDateEnd() {
    return this.constructor.readableDate(this.dateEnd);
  }

  get readableDateEndActual() {
    return this.constructor.readableDate(this.dateEndActual);
  }

  get readableDateEndReason() {
    return this.dateEndReason;
  }

  getTermLength(number, unit) {
    const years = (unit === TIME_MONTH) ? getMonthsToYears(number) : number;
    const numeral = toNumeral(years);

    return this.getLabel('number-unit', null, {
      number: typeof numeral === 'string' ? this.getLabel(numeral, 'numeral') : numeral,
      unit: this.getLabel(TIME_YEAR, 'unit'),
    });
  }

  get readableTenure() {
    return this.getTermLength(this.tenure.number, this.tenure.unit);
  }

  get readableTermLengths() {
    return [...this.terms].reverse().map(termLength =>
      this.getTermLength(termLength.number, termLength.unit)
    );
  }

  get tenure() {
    return this.terms.reduce((collected, current) => {
      const number = collected.number || 0;
      const unit = collected.unit || TIME_MONTH;

      return {
        number: number + current.number,
        unit,
      };
    }, {});
  }

  get termCount() {
    return this.terms.length;
  }
}

module.exports = CityOfficeTerm;
