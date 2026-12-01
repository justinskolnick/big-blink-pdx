const {
  COLLECTION_ATTENDEES,
  COLLECTION_ENTITIES,
  ROLE_ENTITY,
  ROLE_LOBBYIST,
  ROLE_OFFICIAL,
} = require('../../../config/constants');

const resultCityOfficeCityCommissioner = require('../../__fixtures__/city-office/result-city-commissioner-2.json');
const resultCityOfficeCityCouncilor = require('../../__fixtures__/city-office/result-city-councilor.json');
const resultCityCommissioner = require('../../__fixtures__/city-office-term/result-city-commissioner.json');
const resultCityCouncilor = require('../../__fixtures__/city-office-term/result-city-councilor.json');
const resultCityCouncilorDied = require('../../__fixtures__/city-office-term/result-city-councilor-died.json');
const resultCityCouncilorResigned = require('../../__fixtures__/city-office-term/result-city-councilor-resigned.json');
const resultCityCouncilorReelected = require('../../__fixtures__/city-office-term/result-city-councilor-reelected.json');
const resultElection2022Primary = require('../../__fixtures__/elections/result-2022-primary.json');
const resultElection2024General = require('../../__fixtures__/elections/result-2024-general.json');
const resultElection2026General = require('../../__fixtures__/elections/result-2026-general.json');
const resultLobbyist = require('../../__fixtures__/person/result-lobbyist.json');
const resultOfficial = require('../../__fixtures__/person/result-official.json');
const resultPersonStats = require('../__mocks__/result-person-stats.json');

const Person = require('../person');
const CityOffice = require('../../city-office');
const CityOfficeTerm = require('../../city-office-term');
const Election = require('../../election');

describe('labelPrefix', () => {
  test('returns the expected labelPrefix', () => {
    expect(Person.labelPrefix).toBe('person');
  });
});

describe('getLabel()', () => {
  test('returns the expected labels', () => {
    expect(Person.getLabel('percentage', 'incidents')).toBe('Share of total');
    expect(Person.getLabel('total', 'incidents')).toBe('Incident entry count');
    expect(Person.getLabel('totals')).toBe('Totals');
  });
});

describe('className()', () => {
  test('returns the expected field', () => {
    expect(Person.className()).toBe('Person');
  });
});

describe('singular()', () => {
  test('returns the expected field', () => {
    expect(Person.singular()).toBe('person');
  });
});

describe('plural()', () => {
  test('returns the expected field', () => {
    expect(Person.plural()).toBe('people');
  });
});

describe('isValidRoleOption()', () => {
  test('returns the expected values', () => {
    expect(Person.isValidRoleOption(ROLE_ENTITY)).toBe(false);
    expect(Person.isValidRoleOption(ROLE_LOBBYIST)).toBe(true);
    expect(Person.isValidRoleOption(ROLE_OFFICIAL)).toBe(true);
    expect(Person.isValidRoleOption('nada')).toBe(false);
    expect(Person.isValidRoleOption('')).toBe(false);
    expect(Person.isValidRoleOption({})).toBe(false);
    expect(Person.isValidRoleOption(null)).toBe(false);
  });
});

describe('isValidRoleCollection()', () => {
  test('returns the expected values', () => {
    expect(Person.isValidRoleCollection(COLLECTION_ATTENDEES)).toBe(true);
    expect(Person.isValidRoleCollection(COLLECTION_ENTITIES)).toBe(true);
    expect(Person.isValidRoleCollection('nada')).toBe(false);
    expect(Person.isValidRoleCollection('')).toBe(false);
    expect(Person.isValidRoleCollection(null)).toBe(false);
  });
});

describe('getOverviewDetails()', () => {
  let person;
  let cityOffice;
  let cityOfficePrior;
  let cityOfficeTerm;
  let cityOfficeTermPrior;
  let election;
  let electionPrior;

  describe('with a city councilor', () => {
    beforeAll(() => {
      person = new Person(resultOfficial);
      cityOffice = new CityOffice(resultCityOfficeCityCouncilor);
    });

    afterAll(() => {
      person = undefined;
      cityOffice = undefined;
    });

    describe('serving a full term', () => {
      beforeAll(() => {
        cityOfficeTerm = new CityOfficeTerm(resultCityCouncilor);
        election = new Election(resultElection2024General);

        cityOfficeTerm.setCityOffice(cityOffice);
        cityOfficeTerm.setElection(election);
      });

      afterAll(() => {
        cityOfficeTerm = undefined;
        election = undefined;
      });

      test('returns the expected details', () => {
        expect(person.getOverviewDetails({
          terms: [cityOfficeTerm],
        })).toEqual([
          'John was elected to a two-year term as City Councilor for District 3 starting on January 1, 2025.'
        ]);
      });
    });

    describe('who died in office', () => {
      describe('during a first term', () => {
        beforeAll(() => {
          cityOfficeTerm = new CityOfficeTerm(resultCityCouncilorDied);
          election = new Election(resultElection2024General);

          cityOfficeTerm.setCityOffice(cityOffice);
          cityOfficeTerm.setElection(election);
        });

        afterAll(() => {
          cityOfficeTerm = undefined;
          election = undefined;
        });

        test('returns the expected details', () => {
          expect(person.getOverviewDetails({
            terms: [cityOfficeTerm],
          })).toEqual([
            'John was elected to a four-year term as City Councilor for District 3 starting on January 1, 2025. He died in office on November 30, 2025.',
          ]);
        });
      });

      describe('during a second term', () => {
        beforeAll(() => {
          cityOfficeTerm = new CityOfficeTerm(resultCityCouncilorDied);
          election = new Election(resultElection2024General);

          cityOfficeTerm.setCityOffice(cityOffice);
          cityOfficeTerm.setElection(election);

          cityOfficePrior = new CityOffice(resultCityOfficeCityCommissioner);
          cityOfficeTermPrior = new CityOfficeTerm(resultCityCommissioner);
          electionPrior = new Election(resultElection2022Primary);

          cityOfficeTermPrior.setCityOffice(cityOfficePrior);
          cityOfficeTermPrior.setElection(electionPrior);
        });

        afterAll(() => {
          cityOfficePrior = undefined;
          cityOfficeTerm = undefined;
          cityOfficeTermPrior = undefined;
          election = undefined;
          electionPrior = undefined;
        });

        test('returns the expected details', () => {
          expect(person.getOverviewDetails({
            terms: [cityOfficeTerm, cityOfficeTermPrior],
          })).toEqual([
            'John was elected to a four-year term as City Councilor for District 3 starting on January 1, 2025. He died in office on November 30, 2025.',
            'He served on the former City Commission between January 1, 2023, and December 31, 2024.',
          ]);
        });
      });
    });

    describe('who resigned', () => {
      beforeAll(() => {
        cityOfficeTerm = new CityOfficeTerm(resultCityCouncilorResigned);
        election = new Election(resultElection2024General);

        cityOfficeTerm.setCityOffice(cityOffice);
        cityOfficeTerm.setElection(election);
      });

      afterAll(() => {
        cityOfficeTerm = undefined;
        election = undefined;
      });

      test('returns the expected details', () => {
        expect(person.getOverviewDetails({
          terms: [cityOfficeTerm],
        })).toEqual([
          'John was elected to a four-year term as City Councilor for District 3 starting on January 1, 2025. He resigned effective November 30, 2025.',
        ]);
      });
    });

    describe('who was reelected', () => {
      beforeAll(() => {
        cityOfficeTerm = new CityOfficeTerm(resultCityCouncilorReelected);
        election = new Election(resultElection2026General);

        cityOfficeTermPrior = new CityOfficeTerm(resultCityCouncilor);
        electionPrior = new Election(resultElection2024General);


        cityOfficeTerm.setCityOffice(cityOffice);
        cityOfficeTerm.setElection(election);

        cityOfficeTermPrior.setCityOffice(cityOffice);
        cityOfficeTermPrior.setElection(electionPrior);
      });

      afterAll(() => {
        cityOfficeTerm = undefined;
        cityOfficeTermPrior = undefined;
        election = undefined;
        electionPrior = undefined;
      });

      test('returns the expected details', () => {
        expect(person.getOverviewDetails({
          terms: [cityOfficeTerm, cityOfficeTermPrior],
        })).toEqual([
          'John began serving a two-year term as City Councilor for District 3 on January 1, 2025. He was reelected to a four-year term in 2026.',
        ]);
      });
    });
  });
});

describe('adapt()', () => {
  const resultWithRoles = {
    ...resultLobbyist,
    roles: 'official,lobbyist',
  };
  const resultWithTotal = {
    ...resultLobbyist,
    total: 123,
  };

  test('adapts a result', () => {
    const person = new Person(resultLobbyist);

    expect(person.adapted).toEqual({
      id: 123,
      type: 'person',
      name: 'John Doe',
      pernr: null,
      roles: {
        label: 'Roles and Associations',
        list: [],
        options: {},
      },
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/123'
      },
    });
  });

  test('adapts a result with a PERNR', () => {
    const person = new Person(resultOfficial);

    expect(person.adapted).toEqual({
      id: 321,
      type: 'person',
      name: 'John Doe',
      pernr: 1020304,
      roles: {
        label: 'Roles and Associations',
        list: [],
        options: {},
      },
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/321'
      },
    });
  });

  test('adapts a result with roles', () => {
    const person = new Person(resultWithRoles);

    expect(person.adapted).toEqual({
      id: 123,
      type: 'person',
      name: 'John Doe',
      pernr: null,
      roles: {
        label: 'Roles and Associations',
        list: [
          'official',
          'lobbyist',
        ],
        options: {
          lobbyist: true,
          official: true,
        },
      },
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/123'
      },
    });
  });

  test('adapts a result with terms', () => {
    const result = new Person(resultOfficial);
    const cityOffice = new CityOffice(resultCityOfficeCityCouncilor);
    const cityOfficeTerm = new CityOfficeTerm(resultCityCouncilor);
    const election = new Election(resultElection2024General);

    cityOfficeTerm.setCityOffice(cityOffice);
    cityOfficeTerm.setElection(election);

    result.setOverviewDescription({
      hasBeenEmployee: true,
      hasBeenLobbied: true,
      hasLobbied: false,
    });
    result.setOverviewDetails({
      terms: [cityOfficeTerm],
    });
    result.setOverview();

    expect(result.adapted).toEqual({
      id: 321,
      type: 'person',
      name: 'John Doe',
      overview: {
        label: 'Overview',
        labels: {
          details: 'John was elected to a two-year term as City Councilor for District 3 starting on January 1, 2025.',
          intro: '<strong>John Doe</strong> has been lobbied as a City of Portland official.',
          title: 'Overview',
        },
      },
      pernr: 1020304,
      roles: {
        label: 'Roles and Associations',
        list: [],
        options: {},
      },
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/321'
      },
    });
  });

  test('adapts a result with a total', () => {
    const person = new Person(resultWithTotal);

    person.setOverviewDescription({
      hasBeenEmployee: true,
      hasBeenLobbied: true,
      hasLobbied: true,
    });
    person.setOverviewDetails();
    person.overview.setStats(resultPersonStats);
    person.setOverview();

    expect(person.adapted).toEqual({
      id: 123,
      type: 'person',
      name: 'John Doe',
      pernr: null,
      roles: {
        label: 'Roles and Associations',
        list: [],
        options: {},
      },
      overview: {
        label: 'Overview',
        labels: {
          details: null,
          intro: '<strong>John Doe</strong> has been lobbied as a City of Portland official and has lobbied City officials.',
          title: 'Overview',
        },
        stats: {
          entries: [
            {
              dataSourceId: 13,
              id: 123,
              total: 22,
            },
            {
              dataSourceId: 21,
              id: 123,
              total: 19,
            },
            {
              dataSourceId: 22,
              id: 123,
              total: 11,
            },
            {
              dataSourceId: 23,
              id: 123,
              total: 29,
            },
            {
              dataSourceId: 24,
              id: 123,
              total: 24,
            },
            {
              dataSourceId: 25,
              id: 123,
              total: 7,
            },
            {
              dataSourceId: 49,
              id: 123,
              total: 6,
            },
          ],
          estimates: [
            {
              dataSourceId: 13,
              total: null,
            },
            {
              dataSourceId: 21,
              total: null,
            },
            {
              dataSourceId: 22,
              total: null,
            },
            {
              dataSourceId: 23,
              total: null,
            },
            {
              dataSourceId: 24,
              total: null,
            },
            {
              dataSourceId: 25,
              total: null,
            },
            {
              dataSourceId: 49,
              total: 25,
            },
          ],
        },
        totals: {
          label: 'Totals',
          values: {
            total: {
              key: 'total',
              label: 'Incident entry count',
              value: 123,
            },
          },
        },
      },
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/123'
      },
    });
  });

  test('adapts a result with a total and a percentage', () => {
    const person = new Person(resultLobbyist);
    const personWithTotal = new Person(resultWithTotal);

    const incidentCountResult = 246;

    personWithTotal.setGlobalIncidentCount(incidentCountResult);
    personWithTotal.setOverview();

    expect(person.adapted).toEqual({
      id: 123,
      type: 'person',
      name: 'John Doe',
      pernr: null,
      roles: {
        label: 'Roles and Associations',
        list: [],
        options: {},
      },
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/123'
      },
    });

    expect(personWithTotal.adapted).toEqual({
      id: 123,
      type: 'person',
      name: 'John Doe',
      pernr: null,
      roles: {
        label: 'Roles and Associations',
        list: [],
        options: {},
      },
      overview: {
        label: 'Overview',
        labels: {
          details: null,
          intro: null,
          title: 'Overview',
        },
        totals: {
          label: 'Totals',
          values: {
            percentage: {
              key: 'percentage',
              label: 'Share of total',
              value: '50.00%',
            },
            total: {
              key: 'total',
              label: 'Incident entry count',
              value: 123,
            },
          },
        },
      },
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/123'
      },
    });
  });
});

describe('setRole()', () => {
  let person;

  beforeEach(() => {
    person = new Person();
  });

  afterEach(() => {
    person = null;
  });

  describe('without a role', () => {
    test('returns the expected values', () => {
      expect(person.hasRole()).toBe(false);
      expect(person.role?.role).toBe(undefined);
    });
  });

  describe('with a role', () => {
    describe('with an invalid role', () => {
      beforeEach(() => {
        person.setRole(ROLE_ENTITY);
      });

      test('returns the expected values', () => {
        expect(person.hasRole()).toBe(false);
        expect(person.role?.role).toBe(undefined);
        expect(person.role?.hasCollection(COLLECTION_ATTENDEES)).toBe(undefined);
        expect(person.role?.hasCollection(COLLECTION_ENTITIES)).toBe(undefined);
      });
    });

    describe('with a valid role', () => {
      beforeEach(() => {
        person.setRole(ROLE_LOBBYIST);
      });

      test('returns the expected values', () => {
        expect(person.hasRole()).toBe(true);
        expect(person.role?.role).toBe(ROLE_LOBBYIST);
        expect(person.role?.labelPrefix).toBe('person');
        expect(person.role?.hasCollection(COLLECTION_ATTENDEES)).toBe(true);
        expect(person.role?.hasCollection(COLLECTION_ENTITIES)).toBe(true);
      });

      describe('and collection values', () => {
        beforeEach(() => {
          person.role.setCollection(COLLECTION_ATTENDEES, [1, 2, 3]);
          person.role.setCollection(COLLECTION_ENTITIES, [4, 5, 6]);
        });

        test('returns the expected values', () => {
          expect(person.role.getCollection(COLLECTION_ATTENDEES)).toEqual([1, 2, 3]);
          expect(person.role.getCollection(COLLECTION_ENTITIES)).toEqual([4, 5, 6]);
          expect(person.role.toObject()).toEqual({
            attendees: [1, 2, 3],
            entities: [4, 5, 6],
            filterRole: true,
            label: 'As a lobbyist',
            role: 'lobbyist',
          });
        });
      });
    });
  });
});

describe('setData()', () => {
  const resultWithJunk = {
    ...resultOfficial,
    x: 'y',
  };

  test('sets data', () => {
    const person = new Person(resultWithJunk);

    person.setData('z', 'abc');

    expect(person.hasData()).toBe(true);
    expect(person.hasLinks()).toBe(true);

    expect(person.data).toEqual({
      given: 'John',
      family: 'Doe',
      id: 321,
      identical_id: null, // eslint-disable-line camelcase
      name: 'John Doe',
      pernr: 1020304,
      pronoun_subject: 'he', // eslint-disable-line camelcase
      pronoun_possessive: 'his', // eslint-disable-line camelcase
      type: 'person',
      x: 'y',
      z: 'abc',
    });

    expect(person.id).toEqual(321);

    expect(person.adapted).toEqual({
      id: 321,
      name: 'John Doe',
      pernr: 1020304,
      roles: {
        label: 'Roles and Associations',
        list: [],
        options: {},
      },
      type: 'person',
      labels: {
        incidents: {
          title: 'John Doe',
        },
        overview: {
          chart: 'John Doe',
          title: 'John Doe',
        },
      },
      links: {
        self: '/people/321'
      },
    });
  });
});

describe('hasMoved() and identicalId()', () => {
  const resultWithIdenticalId = {
    ...resultLobbyist,
    identical_id: 1, // eslint-disable-line camelcase
  };

  test('returns the expected values', () => {
    const lobbyist = new Person(resultLobbyist);
    const lobbyistDupe = new Person(resultWithIdenticalId);

    expect(lobbyist.hasMoved).toBe(false);
    expect(lobbyistDupe.hasMoved).toBe(true);

    expect(lobbyist.identicalId).toBe(null);
    expect(lobbyistDupe.identicalId).toBe(1);
  });
});

describe('hasPernr() and perner()', () => {
  test('returns the expected values', () => {
    const lobbyist = new Person(resultLobbyist);
    const official = new Person(resultOfficial);

    expect(lobbyist.hasPernr).toBe(false);
    expect(official.hasPernr).toBe(true);

    expect(lobbyist.pernr).toBe(null);
    expect(official.pernr).toBe(1020304);
  });
});
