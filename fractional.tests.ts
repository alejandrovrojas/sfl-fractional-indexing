import { FractionalIndexer } from './fractional.ts';
import { TestSuite } from './fractional.suite.ts';

const tests = new TestSuite();

tests.run('basic: initial keys', () => {
	const frac = new FractionalIndexer();
	const result = frac.generate_n_keys_between(null, null, 20);

	tests.assert_array_equal(result, [
		'a0',
		'a1',
		'a2',
		'a3',
		'a4',
		'a5',
		'a6',
		'a7',
		'a8',
		'a9',
		'aA',
		'aB',
		'aC',
		'aD',
		'aE',
		'aF',
		'aG',
		'aH',
		'aI',
		'aJ',
	]);
});

tests.run('basic: increment', () => {
	const frac = new FractionalIndexer();
	const inc = frac.generate_key_between("a1111111111", null);
	const dec = frac.generate_key_between(null, "a1111111111");

	tests.assert_equal(inc, "a2");
	tests.assert_equal(dec, "a0");
});

tests.print_results();
