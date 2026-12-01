const resultCityOfficeCityCommissioner2 = require('../__fixtures__/city-office/result-city-commissioner-2.json');
const resultCityOfficeCityCommissioner4 = require('../__fixtures__/city-office/result-city-commissioner-4.json');
const resultCityOfficeCityCouncilor = require('../__fixtures__/city-office/result-city-councilor.json');
const resultCityOfficeMayor = require('../__fixtures__/city-office/result-mayor.json');
const resultCityCommissioner = require('../__fixtures__/city-office-term/result-city-commissioner.json');
const resultCityCommissionerPriorDates = require('../__fixtures__/city-office-term/result-city-commissioner-prior-dates.json');
const resultCityCouncilor = require('../__fixtures__/city-office-term/result-city-councilor.json');
const resultCityCouncilorDied = require('../__fixtures__/city-office-term/result-city-councilor-died.json');
const resultCityCouncilorResigned = require('../__fixtures__/city-office-term/result-city-councilor-resigned.json');
const resultMayor = require('../__fixtures__/city-office-term/result-mayor.json');
const resultMayorPriorDates = require('../__fixtures__/city-office-term/result-mayor-prior-dates.json');
const resultMayorPriorPosition = require('../__fixtures__/city-office-term/result-mayor-prior-position.json');
const resultElection2024General = require('../__fixtures__/elections/result-2024-general.json');
const resultElection2022Primary = require('../__fixtures__/elections/result-2022-primary.json');
const resultElection2020General = require('../__fixtures__/elections/result-2020-general.json');
const resultElection2020Special = require('../__fixtures__/elections/result-2020-special.json');
const resultElection2018General = require('../__fixtures__/elections/result-2018-general.json');
const resultElection2016General = require('../__fixtures__/elections/result-2016-general.json');

const CityOffice = require('../city-office');
const CityOfficeTerm = require('../city-office-term');
const Election = require('../election');

describe('className()', () => {
  test('returns the expected field', () => {
    expect(CityOfficeTerm.className()).toBe('CityOfficeTerm');
  });
});

describe('collect', () => {
  let cityOffices;
  let elections;

  beforeAll(() => {
    cityOffices = [
      resultCityOfficeCityCommissioner2,
      resultCityOfficeCityCommissioner4,
      resultCityOfficeCityCouncilor,
      resultCityOfficeMayor,
    ];
    elections = [
      resultElection2016General,
      resultElection2018General,
      resultElection2020Special,
      resultElection2020General,
      resultElection2022Primary,
      resultElection2024General,
    ];
  });

  afterAll(() => {
    cityOffices = undefined;
    elections = undefined;
  });

  describe('with a city councilor', () => {
    describe('with a reelection', () => {
      let cityOffice;
      let election;
      let results;
      let collected;
      let adapted;

      beforeAll(() => {
        results = [
          resultCityCouncilor,
          resultCityCommissionerPriorDates,
          resultCityCommissioner,
        ].map(result => {
          const cityOfficeTerm = new CityOfficeTerm(result);

          cityOffice = new CityOffice(cityOffices.find(office => office.id === result.city_office_id));
          election = new Election(elections.find(election => election.id === result.election_id));

          cityOfficeTerm.setCityOffice(cityOffice);
          cityOfficeTerm.setElection(election);

          return cityOfficeTerm;
        });

        collected = CityOfficeTerm.collect(results);
        adapted = collected.map(result => result.adapted);
      });

      afterAll(() => {
        cityOffice = undefined;
        results = undefined;
        collected = undefined;
        adapted = undefined;
      });

      test('returns the expected array', () => {
        expect(results).toHaveLength(3);
        expect(collected).toHaveLength(2);
        expect(adapted).toHaveLength(2);

        expect(adapted).toEqual([
          {
            dateEnd: 'December 31, 2026',
            dateEndActual: null,
            dateEndReason: null,
            dateStart: 'January 1, 2025',
            elections: [
              {
                date: {
                  label: 'November 5, 2024',
                  value: '2024-11-05',
                },
                id: 5,
                type: 'general',
                year: 2024,
              },
            ],
            id: 8,
            office: {
              district: 3,
              id: 13,
              isElected: true,
              office: 'City Councilor',
              position: 1,
            },
            raw: {
              dateEnd: '2026-12-31',
              dateStart: '2025-01-01',
            },
            tenure: {
              number: 24,
              unit: 'month',
            },
            termLengths: [
              'two-year',
            ],
          },
          {
            dateEnd: 'December 31, 2024',
            dateEndActual: null,
            dateEndReason: null,
            dateStart: 'September 9, 2020',
            elections: [
              {
                date: {
                  label: 'May 17, 2022',
                  value: '2022-05-17',
                },
                id: 10,
                type: 'primary',
                year: 2022,
              },
              {
                date: {
                  label: 'August 11, 2020',
                  value: '2020-08-11',
                },
                id: 14,
                type: 'special',
                year: 2020,
              },
            ],
            id: 17,
            office: {
              district: null,
              id: 4,
              isElected: true,
              office: 'City Commissioner',
              position: 2,
            },
            raw: {
              dateEnd: '2024-12-31',
              dateStart: '2020-09-09',
            },
            tenure: {
              number: 39,
              unit: 'month',
            },
            termLengths: [
              'one-year',
              'two-year',
            ],
          }
        ]);
      });

      describe('wasReelected()', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).wasReelected()).toBe(false);
          expect(collected.at(1).wasReelected()).toBe(true);
        });
      });

      describe('electionHistory', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).electionHistory).toEqual([
            {
              date: {
                label: 'November 5, 2024',
                value: '2024-11-05',
              },
              id: 5,
              type: 'general',
              year: 2024,
            },
          ]);
          expect(collected.at(1).electionHistory).toEqual([
            {
              date: {
                label: 'May 17, 2022',
                value: '2022-05-17',
              },
              id: 10,
              type: 'primary',
              year: 2022,
            },
            {
              date: {
                label: 'August 11, 2020',
                value: '2020-08-11',
              },
              id: 14,
              type: 'special',
              year: 2020,
            },
          ]);
        });
      });

      describe('tenure', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).tenure).toEqual({
            number: 24,
            unit: 'month',
          });
          expect(collected.at(1).tenure).toEqual({
            number: 39,
            unit: 'month',
          });
        });
      });

      describe('termCount', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).termCount).toBe(1);
          expect(collected.at(1).termCount).toBe(2);
        });
      });
    });
  });

  describe('with a mayor', () => {
    describe('with a reelection', () => {
      let cityOffice;
      let election;
      let results;
      let collected;
      let adapted;

      beforeAll(() => {
        results = [
          resultMayor,
          resultMayorPriorDates,
          resultMayorPriorPosition,
        ].map(result => {
          const cityOfficeTerm = new CityOfficeTerm(result);

          cityOffice = new CityOffice(cityOffices.find(office => office.id === result.city_office_id));
          election = new Election(elections.find(election => election.id === result.election_id));

          cityOfficeTerm.setCityOffice(cityOffice);
          cityOfficeTerm.setElection(election);

          return cityOfficeTerm;
        });

        collected = CityOfficeTerm.collect(results);
        adapted = collected.map(result => result.adapted);
      });

      afterAll(() => {
        cityOffice = undefined;
        results = undefined;
        collected = undefined;
        adapted = undefined;
      });

      test('returns the expected array', () => {
        expect(results).toHaveLength(3);
        expect(collected).toHaveLength(2);
        expect(adapted).toHaveLength(2);

        expect(adapted).toEqual([
          {
            dateEnd: 'December 31, 2028',
            dateEndActual: null,
            dateEndReason: null,
            dateStart: 'January 1, 2021',
            id: 3,
            office: {
              district: null,
              id: 1,
              isElected: true,
              office: 'Mayor',
              position: null,
            },
            elections: [
              {
                date: {
                  label: 'November 5, 2024',
                  value: '2024-11-05',
                },
                id: 5,
                type: 'general',
                year: 2024,
              },
              {
                date: {
                  label: 'November 3, 2020',
                  value: '2020-11-03',
                },
                id: 13,
                type: 'general',
                year: 2020,
              },
            ],
            raw: {
              dateEnd: '2028-12-31',
              dateStart: '2021-01-01',
            },
            tenure: {
              number: 96,
              unit: 'month',
            },
            termLengths: [
              'four-year',
              'four-year',
            ],
          },
          {
            dateEnd: 'December 31, 2020',
            dateEndActual: null,
            dateEndReason: null,
            dateStart: 'January 1, 2017',
            id: 1,
            office: {
              district: null,
              id: 6,
              isElected: true,
              office: 'City Commissioner',
              position: 4,
            },
            elections: [
              {
                date: {
                  label: 'November 8, 2016',
                  value: '2016-11-08',
                },
                id: 24,
                type: 'general',
                year: 2016,
              },
            ],
            raw: {
              dateEnd: '2020-12-31',
              dateStart: '2017-01-01',
            },
            tenure: {
              number: 48,
              unit: 'month',
            },
            termLengths: [
              'four-year',
            ],
          },
        ]);
      });

      describe('wasReelected()', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).wasReelected()).toBe(true);
          expect(collected.at(1).wasReelected()).toBe(false);
        });
      });

      describe('electionHistory', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).electionHistory).toEqual([
            {
              date: {
                label: 'November 5, 2024',
                value: '2024-11-05',
              },
              id: 5,
              type: 'general',
              year: 2024,
            },
            {
              date: {
                label: 'November 3, 2020',
                value: '2020-11-03',
              },
              id: 13,
              type: 'general',
              year: 2020,
            },
          ]);
          expect(collected.at(1).electionHistory).toEqual([
            {
              date: {
                label: 'November 8, 2016',
                value: '2016-11-08',
              },
              id: 24,
              type: 'general',
              year: 2016,
            },
          ]);
        });
      });

      describe('tenure', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).tenure).toEqual({
            number: 96,
            unit: 'month',
          });
          expect(collected.at(1).tenure).toEqual({
            number: 48,
            unit: 'month',
          });
        });
      });

      describe('termCount', () => {
        test('returns the expected value', () => {
          expect(collected.at(0).termCount).toBe(2);
          expect(collected.at(1).termCount).toBe(1);
        });
      });
    });
  });
});

describe('with a mayor', () => {
  let cityOffice;
  let cityOfficeTerm;
  let election;

  beforeAll(() => {
    cityOffice = new CityOffice(resultCityOfficeMayor);
    cityOfficeTerm = new CityOfficeTerm(resultMayor);
    election = new Election(resultElection2024General);

    cityOfficeTerm.setCityOffice(cityOffice);
    cityOfficeTerm.setElection(election);
  });

  afterAll(() => {
    cityOffice = undefined;
    cityOfficeTerm = undefined;
    election = undefined;
  });

  describe('adapt()', () => {
    test('returns the expected object', () => {
      expect(cityOfficeTerm.adapted).toEqual({
        dateEnd: 'December 31, 2028',
        dateEndActual: null,
        dateEndReason: null,
        dateStart: 'January 1, 2025',
        id: 3,
        office: {
          district: null,
          id: 1,
          isElected: true,
          office: 'Mayor',
          position: null,
        },
        elections: [
          {
            date: {
              label: 'November 5, 2024',
              value: '2024-11-05',
            },
            id: 5,
            type: 'general',
            year: 2024,
          },
        ],
        raw: {
          dateEnd: '2028-12-31',
          dateStart: '2025-01-01',
        },
        tenure: {
          number: 48,
          unit: 'month',
        },
        termLengths: [
          'four-year',
        ],
      });
    });
  });

  describe('readableTenure()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.readableTenure).toEqual('four-year');
    });
  });

  describe('isCurrent()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.isCurrent()).toBe(true);
    });
  });

  describe('wasReelected()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.wasReelected()).toBe(false);
    });
  });

  describe('endedEarly()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.endedEarly()).toBe(false);
      expect(cityOfficeTerm.died()).toBe(false);
      expect(cityOfficeTerm.resigned()).toBe(false);
      expect(cityOfficeTerm.dateEndActual).toBe(null);
      expect(cityOfficeTerm.dateEndReason).toBe(null);
    });
  });
});

describe('with a city commissioner', () => {
  let cityOffice;
  let cityOfficeTerm;
  let election;

  beforeAll(() => {
    cityOffice = new CityOffice(resultCityOfficeCityCommissioner2);
    cityOfficeTerm = new CityOfficeTerm(resultCityCommissioner);
    election = new Election(resultElection2020General);

    cityOfficeTerm.setCityOffice(cityOffice);
    cityOfficeTerm.setElection(election);
  });

  afterAll(() => {
    cityOffice = undefined;
    cityOfficeTerm = undefined;
    election = undefined;
  });

  describe('adapt()', () => {
    test('returns the expected object', () => {
      expect(cityOfficeTerm.adapted).toEqual({
        dateEnd: 'December 31, 2024',
        dateEndActual: null,
        dateEndReason: null,
        dateStart: 'January 1, 2023',
        id: 17,
        office: {
          district: null,
          id: 4,
          isElected: true,
          office: 'City Commissioner',
          position: 2,
        },
        elections: [
          {
            date: {
              label: 'November 3, 2020',
              value: '2020-11-03',
            },
            id: 13,
            type: 'general',
            year: 2020,
          },
        ],
        raw: {
          dateEnd: '2024-12-31',
          dateStart: '2023-01-01',
        },
        tenure: {
          number: 24,
          unit: 'month',
        },
        termLengths: [
          'two-year',
        ],
      });
    });
  });

  describe('readableTenure()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.readableTenure).toEqual('two-year');
    });
  });

  describe('isCurrent()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.isCurrent()).toBe(false);
    });
  });

  describe('wasReelected()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.wasReelected()).toBe(false);
    });
  });

  describe('endedEarly()', () => {
    test('returns the expected value', () => {
      expect(cityOfficeTerm.endedEarly()).toBe(false);
      expect(cityOfficeTerm.died()).toBe(false);
      expect(cityOfficeTerm.resigned()).toBe(false);
      expect(cityOfficeTerm.dateEndActual).toBe(null);
      expect(cityOfficeTerm.dateEndReason).toBe(null);
    });
  });
});

describe('with a city councilor', () => {
  let cityOffice;
  let cityOfficeTerm;
  let election;

  beforeAll(() => {
    cityOffice = new CityOffice(resultCityOfficeCityCouncilor);
    cityOfficeTerm = new CityOfficeTerm(resultCityCouncilor);
    election = new Election(resultElection2024General);

    cityOfficeTerm.setCityOffice(cityOffice);
    cityOfficeTerm.setElection(election);
  });

  afterAll(() => {
    cityOffice = undefined;
    cityOfficeTerm = undefined;
    election = undefined;
  });

  describe('with a normal tenure', () => {
    describe('adapt()', () => {
      test('returns the expected object', () => {
        expect(cityOfficeTerm.adapted).toEqual({
          dateEnd: 'December 31, 2026',
          dateEndActual: null,
          dateEndReason: null,
          dateStart: 'January 1, 2025',
          id: 8,
          office: {
            district: 3,
            id: 13,
            isElected: true,
            office: 'City Councilor',
            position: 1,
          },
          elections: [
            {
              date: {
                label: 'November 5, 2024',
                value: '2024-11-05',
              },
              id: 5,
              type: 'general',
              year: 2024,
            },
          ],
          raw: {
            dateEnd: '2026-12-31',
            dateStart: '2025-01-01',
          },
          tenure: {
            number: 24,
            unit: 'month',
          },
          termLengths: [
            'two-year',
          ],
        });
      });
    });

    describe('readableTenure()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.readableTenure).toEqual('two-year');
      });
    });

    describe('isCurrent()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.isCurrent()).toBe(true);
      });
    });

    describe('wasReelected()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.wasReelected()).toBe(false);
      });
    });

    describe('endedEarly()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.endedEarly()).toBe(false);
        expect(cityOfficeTerm.died()).toBe(false);
        expect(cityOfficeTerm.resigned()).toBe(false);
        expect(cityOfficeTerm.dateEndActual).toBe(null);
        expect(cityOfficeTerm.dateEndReason).toBe(null);
      });
    });
  });

  describe('with a death', () => {
    beforeAll(() => {
      cityOfficeTerm = new CityOfficeTerm(resultCityCouncilorDied);
    });

    describe('isCurrent()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.isCurrent()).toBe(false);
      });
    });

    describe('endedEarly()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.endedEarly()).toBe(true);
        expect(cityOfficeTerm.died()).toBe(true);
        expect(cityOfficeTerm.resigned()).toBe(false);
        expect(cityOfficeTerm.dateEndActual).not.toBe(null);
        expect(cityOfficeTerm.dateEndReason).toBe('death');
      });
    });
  });

  describe('with a resignation', () => {
    beforeAll(() => {
      cityOfficeTerm = new CityOfficeTerm(resultCityCouncilorResigned);
    });

    describe('isCurrent()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.isCurrent()).toBe(false);
      });
    });

    describe('endedEarly()', () => {
      test('returns the expected value', () => {
        expect(cityOfficeTerm.endedEarly()).toBe(true);
        expect(cityOfficeTerm.died()).toBe(false);
        expect(cityOfficeTerm.resigned()).toBe(true);
        expect(cityOfficeTerm.dateEndActual).not.toBe(null);
        expect(cityOfficeTerm.dateEndReason).toBe('resignation');
      });
    });
  });
});
