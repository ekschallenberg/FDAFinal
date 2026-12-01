/*
 * Excel / SQL Exam Practice — question bank (70 questions from excel-sql-exam-practice.pdf).
 *
 * The PDF has no answer key, so every answer here is written for this site.
 *
 * Answer markup (used only by the quiz grader; the review flashcards show the plain text):
 *   [[text shown in the answer::synonym one::synonym two]]
 *     = one "key point". The quiz counts the key point as covered when the student's answer
 *       contains ALL the words of ANY one synonym (word endings and small typos are ignored).
 *     A synonym that starts with ~ is a regular expression tested against the lower-cased answer.
 *   need (optional) = how many key points must be covered to be marked correct automatically.
 *       Default: 60% of the key points, rounded up.
 */
const QUESTIONS = [
  /* ───────────── EXCEL ───────────── */
  { id: 1, section: "Excel",
    q: "A CSV file holds the county code 05007. Excel shows 5007 after the file is opened with a double-click. What happened, and how is the column imported so that the code keeps its zero?",
    a: "Excel read the code as a [[number::number::numeric::converted::treated]], so the [[leading zero was dropped::leading zero::zero::dropped::lost]] and 05007 became 5007. Import the file (Data > From Text/CSV, or the Text Import Wizard) and set that column's format to [[Text::text]] instead of double-clicking it, so the code stays 05007." },

  { id: 2, section: "Excel",
    q: "In a source file, a blank rate means that no rate was reported, and Exempt means that the lender did not have to report one. What information is lost when the import turns both into blank cells?",
    a: "[[The difference between the two is lost::difference::distinction::distinguish::tell apart::cannot tell::indistinguishable::same]]: a blank now looks the same whether the rate was [[missing (not reported)::missing::not reported::unreported]] or the lender was [[exempt (not required to report)::exempt::exemption::not required]]. Exempt lenders then look like lenders that failed to report, and any count or average treats them wrongly." },

  { id: 3, section: "Excel",
    q: "A column of ages uses the number 8888 to mean not applicable. Why is the average of that column not an average age?",
    a: "8888 is a [[code, not a real age::code::placeholder::not a real age::not an age::flag]]. Excel treats it as a real number, so it is [[counted in the average and pulls it far too high::inflate::pull::too high::skew::distort::huge::raises]]. The 8888 values must be [[excluded or turned into blanks first::exclude::remove::blank::filter out::ignore::replace]] before averaging." },

  { id: 4, section: "Excel",
    q: "The formula =SUM(Loans[Amount]) sums a column of a Table. Later, new rows are added to the Table. What happens to the result of the formula, and why?",
    a: "The result [[updates automatically and includes the new rows::update::recalculate::includes the new::increase::grows]], because the Table [[expands when rows are added::table expands::expands::grows::extends]] and the structured reference Loans[Amount] [[points to the whole column, not a fixed range of cells::structured reference::whole column::entire column::column name::not a fixed range]]." },

  { id: 5, section: "Excel",
    q: "The formula =B6 reads an input cell. When the formula is copied one row down, the copy reads the wrong cell. Which cell does the copy read, and how is the reference written so that every copy reads B6?",
    a: "The copy reads [[B7::b7]] because the reference is [[relative, so it shifts one row when copied::relative::shifts::moves::adjusts]]. Write it as an [[absolute reference, $B$6, with dollar signs::absolute::$b$6::dollar sign::dollar::lock::anchor::fix the reference]] so every copy still reads B6." },

  { id: 6, section: "Excel",
    q: "An analyst picks a value that several formulas use, such as a minimum loan amount or the year to report on. Why is that value placed in its own labeled input cell and not typed inside each formula that uses it?",
    a: "It can be [[changed in one place and every formula updates::one place::once::single cell::update all::automatically::updates everywhere::all formulas]]. It also avoids [[hard-coded numbers hidden inside formulas::hard-coded::hardcoded::hidden::typed::magic number::buried]], and a [[labeled cell makes the assumption visible and easy to audit::label::visible::transparent::audit::documented::assumption::clear]]." },

  { id: 7, section: "Excel",
    q: "A check cell compares the result of a formula with an expected value. Why must the expected value come from a source other than the formula being checked?",
    a: "A formula checked against itself [[always agrees::always agree::always match::always true::circular::same formula::same result]], so the check [[cannot catch a mistake in the formula::catch error::catch mistake::detect::find error::uncover::reveal]]. The expected value must come from an [[independent source or method::independent::different source::another source::separate::different method::second method]]." },

  { id: 8, section: "Excel",
    q: "Before anything in a dataset is counted or summed, the analyst works out what one row represents. Why does that come first?",
    a: "What one row represents (the [[grain::grain::what a row represents::meaning of a row::row represents::each row]]) decides what a count or sum means. If the analyst guesses wrong, the numbers are [[misread or double counted::misread::double count::wrong::mislead::misleading::overcount::inflated::incorrect]]." },

  { id: 9, section: "Excel",
    q: "A file has one row for each action that a lender reported on a mortgage application: a loan made, an application denied, or a loan bought from another lender. Why is the number of rows that a lender has in the file not the number of loans the lender made?",
    a: "Each row is an [[action (event), not a loan::action::event::transaction::not a loan::not loans]]. Denied applications and [[purchased loans are rows too::denied::denial::denials::purchased::bought::purchase]], so only the rows whose action is a loan made are [[originations: filter to those rows before counting::filter::only count::only the::originat::loans made::made]]." },

  { id: 10, section: "Excel",
    q: "What does XLOOKUP do?",
    a: "XLOOKUP [[searches for a key (value) in a lookup column::search::look up::lookup::finds::find::looks for]] and [[returns the matching value from the same position in another column::return::corresponding::same row::same position::matching value::result]]. It can also give a chosen result when nothing is found." },

  { id: 11, section: "Excel",
    q: "A lookup table is searched by a key, the value that the lookup matches on. How many times should each key value appear in the lookup table, and why?",
    a: "Exactly [[once, so keys are unique::once::exactly one::one time::single::unique]]. A lookup [[returns only the first match::first match::only the first::first one::first row]], so duplicate keys make the result [[ambiguous or silently wrong::ambiguous::wrong::duplicate::incorrect::unreliable::misleading]]." },

  { id: 12, section: "Excel",
    q: "One lookup table holds the codes of several fields. Code 1 appears on one row for the field status and on another row for the field purpose, with a different label on each. A lookup on the code alone can return the label of the wrong field. Why, and what should the lookup match on?",
    a: "The code alone is [[not unique across fields::not unique::appears twice::more than one::repeated::duplicate::both fields::same code]], and the lookup [[returns the first match, which may be the other field's label::first match::first row::first one::first]]. Match on [[the field name and the code together (a combined key)::both::field and code::composite::combined::concatenated::together]]." },

  { id: 13, section: "Excel",
    need: 2,
    q: "A lookup formula is filled down a table, and some rows of the table find no match in the lookup table. Name two possible reasons why a row finds no match.",
    a: "Possible reasons: the [[key is not in the lookup table::not exist::missing::not in the lookup::not in the table::no such key::doesn't exist]]; the keys are formatted differently, for example [[extra spaces::spaces::space::trailing::leading space]]; [[numbers stored as text (or the reverse)::text::data type::type mismatch::number stored]]; or a [[typo or different spelling or code::typo::misspell::spelling::different code::mistyped]]." },

  { id: 14, section: "Excel",
    q: "One table writes an aircraft ID as N123AB. Another table drops the leading N and adds spaces at the end of the ID. Why does a lookup between the two tables fail, and what is done to the keys so that the lookup works?",
    a: "The two keys are [[not identical (the N is missing and there are extra spaces)::not identical::not the same::different::do not match::not match::mismatch]], and the lookup needs an exact match. Clean the keys: [[TRIM the spaces::trim::remove the spaces::remove spaces::spaces]], and [[add or remove the N so both tables use the same form::add the n::remove the n::same form::same format::standardize::standardise::consistent::clean]]." },

  { id: 15, section: "Excel",
    q: "What is a spilled range?",
    a: "The block of cells that [[one dynamic array formula fills automatically::dynamic array::one formula::single formula::array formula::formula]], because its results [[spill into the neighboring cells::spill::neighbor::adjacent::overflow::fill]]. The range [[resizes itself when the results change::resize::grows::changes size::shrinks::automatic::dynamic]]." },

  { id: 16, section: "Excel",
    q: "One sheet gets a subset of the rows of a table from a FILTER formula. Another sheet gets the same rows by copy and paste. How do the two sheets differ when the source table changes?",
    a: "The FILTER sheet is [[live: it updates automatically when the source changes::update::dynamic::live::recalculate::automatic::changes too]]. The pasted copy is [[static: it does not update and goes stale::static::stale::does not update::not update::stays the same::old::outdated]]." },

  { id: 17, section: "Excel",
    q: "What is the difference between the mean and the median?",
    a: "The mean is the [[sum of the values divided by how many there are (the average)::average::sum divided::divided by the count::total divided::add up::sum/count]]. The median is the [[middle value when the values are sorted::middle::50th percentile::halfway::half above and half below]]. The mean is [[pulled by extreme values; the median is not::outlier::extreme::sensitive::robust::resistant::affected]]." },

  { id: 18, section: "Excel",
    q: "A distribution has a long tail of very large values. Is the mean above or below the median, and why?",
    a: "The mean is [[above (higher than) the median::above::higher::greater::larger::bigger::more than]], because the [[very large values pull the mean up::pull::drag::skew::inflate::raise::stretch]], while the median [[only depends on the middle position and is not affected by extreme values::not affected::unaffected::resistant::robust::less affected::middle]]." },

  { id: 19, section: "Excel",
    q: "What does the standard deviation measure?",
    a: "It measures the [[spread (variation) of the values::spread::variation::variability::dispersion::vary::scatter]]: roughly the [[typical distance of a value from the mean::distance::deviate::far from the mean::away from the mean::from the mean]]." },

  { id: 20, section: "Excel",
    q: "What are the quartiles, and what is the interquartile range (IQR)?",
    a: "The quartiles [[split the sorted data into four equal parts::four::quarters::quarter::25th::25%::four equal]]: [[Q1 (25th percentile), Q2 (the median), Q3 (75th percentile)::q1::q3::75th::75%::median]]. The IQR is [[Q3 minus Q1, the spread of the middle 50% of the data::q3 minus q1::q3 q1::middle 50::middle half::difference between q3::range of the middle]]." },

  { id: 21, section: "Excel",
    q: "What does a histogram show?",
    a: "The [[distribution (shape) of one numeric variable::distribution::shape::spread]]. The values are [[grouped into bins (ranges)::bin::bucket::range::interval::group]], and the [[height of each bar shows how many values fall in that bin::count::frequency::how many::height]]." },

  { id: 22, section: "Excel",
    q: "What is a z-score?",
    a: "The [[number of standard deviations a value is above or below the mean::standard deviation::sd::std dev::standard deviations]]. It is [[(value minus the mean) divided by the standard deviation::minus the mean::minus mean::subtract the mean::subtract mean::value - mean::x minus::from the mean::formula]]." },

  { id: 23, section: "Excel",
    need: 2,
    q: "An analyst removes outliers before reporting a mean. Name two facts about the removal that the report should give the reader, so that the reader can judge the mean.",
    a: "[[How many values (or what share) were removed::how many::number removed::count::percent::share::proportion::how much]]; [[the rule or threshold used to decide what is an outlier::rule::threshold::criteria::criterion::cutoff::cut-off::definition::how outliers were defined]]; and ideally the [[mean with and without the outliers::with and without::before and after::both means::original mean::mean before]]." },

  { id: 24, section: "Excel",
    q: "A table ranks lenders by mean loan amount, and the lender at the top made only one loan. What other figure should the table show beside each mean, and why?",
    a: "The [[number of loans (the count, n) behind each mean::count::number of loans::how many loans::sample size::n::number of observations]]. A mean based on [[one or very few loans is unreliable and not representative::unreliable::one loan::small::few::not representative::noisy::misleading::not meaningful]]." },

  { id: 25, section: "Excel",
    q: "A PivotTable is built on a source table of many rows. Each cell of the PivotTable shows one figure. Which rows of the source table does that figure come from, and how is the figure computed from them?",
    a: "From the [[rows that match both the cell's row label and its column label (and any filters)::match::belong::both::intersection::row and column::fall in::fit]]. The figure is an [[aggregation (sum, count, average...) of the value field over those rows::sum::count::average::aggregate::aggregation::summarize::summarise]]." },

  { id: 26, section: "Excel",
    q: "A PivotTable counts loans, with the loan purpose in Rows and the year in Columns. The cell for home purchase loans in 2022 shows 40% when the values are shown as \"% of Column Total\" and 45% when they are shown as \"% of Row Total\". What is the denominator of each percentage?",
    a: "\"% of Column Total\": the denominator is [[the total of the 2022 column (all loans in 2022, every purpose)::column total::2022 column::all 2022 loans::all loans in 2022::loans in 2022]]. \"% of Row Total\": the denominator is [[the total of the home purchase row (all home purchase loans, every year)::row total::home purchase row::all home purchase loans::all years::every year::home purchase loans]]." },

  { id: 27, section: "Excel",
    q: "A column holds 1 on denied applications and 0 on every other row. What does the sum of the column tell you, and what does the average of the column tell you?",
    a: "The sum is the [[number of denied applications::number of denied::count of denied::how many denied::number of denials::total denied::number denied::count of denials]]. The average is the [[denial rate: the share (percentage) of rows that were denied::rate::proportion::share::percent::percentage::fraction::ratio]]." },

  { id: 28, section: "Excel",
    q: "Four groups of applicants each have a denial rate, and the groups differ greatly in size. Why is the average of the four rates not the denial rate of all applicants together?",
    a: "A simple average gives [[each group equal weight even though the groups differ in size::equal weight::different size::unequal::size differ::sizes differ::differ in size::same weight]]. The overall rate is [[total denials divided by total applicants::total denials::total denied::all applicants::total applicants::divided by the total]], which is a [[weighted average (weighted by group size)::weighted::weight]]." },

  { id: 29, section: "Excel",
    need: 2,
    q: "When five years of loans are combined, low-income borrowers paid a lower average interest rate than high-income borrowers. Within each single year, the two groups paid the same average rate. How can the combined average be lower for low-income borrowers?",
    a: "The groups have a [[different mix across the years::mix::composition::distribut::proportion::different years::spread across the years]]. Average rates differ from year to year, and [[low-income borrowers have more of their loans in the low-rate years::low-rate::lower rate year::years with lower rates::low rate years::more loans in::more of their loans]]. This is [[Simpson's paradox: a hidden variable (the year) drives the gap::simpson::confound::lurking::paradox::third variable::hidden variable]]." },

  { id: 30, section: "Excel",
    q: "A lender changed its name, so a PivotTable grouped by lender name shows the lender on two rows. What kind of column should the PivotTable group on instead of the name?",
    a: "Group on a [[unique identifier (a lender ID or code)::id::identifier::code::key::number]] that [[does not change when the name changes::stable::unchanged::consistent::does not change::same over time::never changes::same id]]." },

  { id: 31, section: "Excel",
    q: "A PivotTable sums the year-end assets of a bank over ten years, and it sums the net income of the bank over the same ten years. Why is the ten-year sum of net income meaningful and the ten-year sum of year-end assets not?",
    a: "Net income is a [[flow earned over a period, so ten years add up to the total earned::flow::over a period::total earned::accumulate::earned during::each year's::adds up]]. Assets are a [[stock: a balance at one point in time::stock::balance::snapshot::point in time::at a point::at one point]], so adding the balances [[counts the same assets again and again::double count::count the same::repeat::meaningless::overlap::again and again::counted multiple]]." },

  { id: 32, section: "Excel",
    need: 2,
    q: "Why is a figure from a PivotTable checked against the same figure computed with a formula?",
    a: "To [[verify that the PivotTable is correct::verify::validate::confirm::check it::correct]]. A PivotTable can be set up wrongly or be out of date ([[wrong field, filter or aggregation, or not refreshed::error::mistake::wrong::refresh::stale::filter::out of date]]), and the formula is an [[independent second method that catches the difference::independent::different method::cross-check::cross check::reconcile::second way::another way]]." },

  { id: 33, section: "Excel",
    q: "A table has one row per product on an order, so an order with three products has three rows. Why does counting the rows not give the number of orders?",
    a: "Each row is a [[product line (line item), not an order::line item::product line::one row per product::each row is a product::grain]], so an order with several products is [[counted several times::multiple times::more than once::three times::several times::repeat::overcount::double]]." },

  { id: 34, section: "Excel",
    q: "A table has one row per product on an order, so an order ID repeats on several rows. A helper column, called a first-occurrence flag, holds 1 on the first row where each order ID appears and 0 on every later row with the same order ID. What does the sum of that column give, and why?",
    a: "The sum is the [[number of distinct (unique) orders::distinct::unique::different orders::number of orders]], because [[each order ID gets exactly one 1, on its first row, so every order is counted once::once::one 1::only once::exactly one::single 1::one time]]." },

  { id: 35, section: "Excel",
    q: "A PivotTable shows the number of distinct customers in each year. Why is the sum of the yearly figures larger than the number of distinct customers in the whole file?",
    a: "A customer who buys in [[several years is counted in each of those years::several years::multiple years::more than one year::each year::many years::different years]]. Adding the yearly figures [[counts that customer more than once, while the whole-file distinct count counts them once::more than once::multiple times::double::overlap::counted again::twice::repeat]]." },

  { id: 36, section: "Excel",
    q: "What is a cohort of customers?",
    a: "A [[group of customers who share a starting point or characteristic (for example, the same month or year of first purchase)::group::share::same::first purchase::acquired::started::joined]], which is [[followed over time to compare their behavior (retention, spending)::over time::track::follow::retention::compare::behavior::behaviour]]." },

  /* ───────────── SQL ───────────── */
  { id: 37, section: "SQL",
    q: "What is a relational database?",
    a: "A database that stores data in [[tables of rows and columns::tables::rows and columns::table]] that are [[related (linked) to each other through keys::related::linked::relationship::keys::primary key::foreign key::connected]], and that is [[queried with SQL::sql::query::queries]]." },

  { id: 38, section: "SQL",
    need: 2,
    q: "Why does the database of a firm split its data across many tables and not keep everything in one wide table?",
    a: "To [[avoid repeating the same data::redundan::repeat::duplicat::repetition::repeating]]. Each fact is [[stored once, so it is easier to update and stays consistent::once::one place::update::consistent::consistency::integrity::anomal::single place]]. When the data is needed together, the tables are [[joined through keys::join::combine::keys::linked::related]]." },

  { id: 39, section: "SQL",
    q: "Does a SELECT query change the data stored in the tables? Explain.",
    a: "No. A SELECT only [[reads (retrieves) data::read::retrieve::read-only::only reads::reads only::returns::display::look]]. Changing stored data takes [[INSERT, UPDATE or DELETE::insert::update::delete::modify::change statements]]." },

  { id: 40, section: "SQL",
    q: "Do the rows of a database table have a built-in order, and what does that mean for the result of a query with no ORDER BY?",
    a: "No, the rows are [[an unordered set with no built-in order::unordered::no order::no built-in::no inherent::no natural::no guaranteed order::no fixed order]]. Without ORDER BY, the order of the results is [[not guaranteed and can change::not guaranteed::can change::vary::unpredictable::arbitrary::any order::random::may change]]." },

  { id: 41, section: "SQL",
    q: "What is the grain of a table?",
    a: "The grain is [[what one row represents::one row represents::each row represents::row stands for::what a row is::what each row is::what a row represents]], that is, the [[level of detail of the table (for example, one row per order line)::level of detail::granularity::detail::level]]." },

  { id: 42, section: "SQL",
    need: 1,
    q: "What is a primary key?",
    a: "A [[column (or columns) whose value uniquely identifies each row::uniquely identif::unique identifier::unique::identif::identify each row]]. Its values are [[never repeated and never NULL::not null::no null::never null::no duplicates::cannot be empty::not empty::never repeat::not repeated]]." },

  { id: 43, section: "SQL",
    q: "What is a foreign key?",
    a: "A column in one table that [[refers to the primary key of another table::refers to::references::reference::matches::points to::primary key of another::primary key in another::primary key]]. It [[links the two tables so they can be joined::link::connect::relationship::relate::join]]." },

  { id: 44, section: "SQL",
    q: "What does the SELECT clause do, and what does the FROM clause do?",
    a: "SELECT [[chooses the columns (or calculated values) to return::columns::column::choose::pick::specif::which columns::expressions]]. FROM [[names the table the data comes from::table::source::from which::named table]]." },

  { id: 45, section: "SQL",
    q: "What does the WHERE clause do?",
    a: "It [[filters rows::filter::filters rows::limits rows::restrict rows::selects rows]], keeping only the rows that [[meet a condition::condition::criteria::criterion::meet::satisfy::match::true]]." },

  { id: 46, section: "SQL",
    q: "A filter is written color = 'Red' OR color = 'Blue' AND price > 100. Does it keep red rows with a price of 100 or less, and why? What is added to the filter so that the price condition applies to both colors?",
    a: "[[Yes, it keeps them::yes::keeps them::kept::keeps all red::any price::regardless of price::red rows]], because [[AND is evaluated before OR::and before or::and first::and takes precedence::precedence::and binds tighter::and is evaluated first::and is processed first]], so the filter means color = 'Red' OR (color = 'Blue' AND price > 100). Add [[parentheses around the two colors::parenthes::brackets::bracket]]: (color = 'Red' OR color = 'Blue') AND price > 100." },

  { id: 47, section: "SQL",
    need: 2,
    q: "What does LIMIT do, and why is it usually used together with ORDER BY?",
    a: "LIMIT [[caps the number of rows returned::number of rows::first n::restrict::caps::only n::top n::cap::limit the rows::maximum]]. Without ORDER BY the rows come in [[no guaranteed order, so which rows you get is arbitrary::arbitrary::not guaranteed::random::unpredictable::no order::any rows]]; ORDER BY [[decides which rows come first (for example, the top 10)::which rows::top::first rows::sorted::sort::order the rows]]." },

  { id: 48, section: "SQL",
    q: "In a query on a table of orders, what does COUNT(*) count, and what does COUNT(DISTINCT customer_id) count?",
    a: "COUNT(*) counts the [[rows (here, orders)::rows::row::number of rows::all rows::orders]]. COUNT(DISTINCT customer_id) counts the [[different (unique) customers::distinct::unique::different customers::each customer once::unique customers]]." },

  { id: 49, section: "SQL",
    need: 1,
    q: "What does NULL mean?",
    a: "NULL means [[a missing or unknown value (no value)::missing::unknown::absent::no value::unavailable::absence::not known::empty value]]. It is [[not the same as zero or an empty string::not zero::not empty::not blank::zero or empty::not 0]]." },

  { id: 50, section: "SQL",
    q: "Why does WHERE color = NULL return no rows, and what is written instead?",
    a: "NULL is [[unknown, so any comparison with it is unknown, never true::unknown::never true::not true::cannot be compared::not equal to anything::not equal to itself::isn't true]]. Write [[IS NULL::~is[ ]+null::is null]] instead." },

  { id: 51, section: "SQL",
    q: "A column of colors holds NULL on some rows. Does WHERE color <> 'Red' keep those rows? Explain.",
    a: "[[No, rows where color is NULL are dropped::no::dropped::excluded::removed::not kept::left out::do not keep::are not kept::filtered out]], because [[comparing NULL with 'Red' is unknown, not true::unknown::not true::null comparison::comparison with null::comparing null]]. To keep them, add [[OR color IS NULL::~or color is[ ]+null::or is null::or color null]]." },

  { id: 52, section: "SQL",
    need: 2,
    q: "Why is a value rounded only when it is displayed, and not before it is used in another calculation?",
    a: "Rounding early [[loses precision::loses precision::lose precision::precision::accuracy::less accurate::lose accuracy]], and small errors [[build up in later calculations::build up::accumulate::compound::propagate::errors::add up::grow]]. Rounding is for [[display only; calculate with the full value::display::presentation::full value::unrounded::full precision::only for show::only when shown]]." },

  { id: 53, section: "SQL",
    q: "A table holds three years of orders. What goes wrong when sales are grouped by the month number (1 to 12) alone?",
    a: "The same month of different years is [[combined (for example, all Januaries from three years together)::combined::merged::mixed together::same month::january::lumped::added together::grouped together]]. Group by [[year and month (or a year-month value)::year and month::year-month::both year::include the year::add the year::year plus month]] instead." },

  { id: 54, section: "SQL",
    q: "What does CASE do, and what is an Excel function that does the same job?",
    a: "CASE applies [[conditional logic: it returns a value depending on conditions (WHEN ... THEN ... ELSE)::condition::conditional::when then::else::logic::depending on]]. The Excel equivalent is [[IF (or IFS, SWITCH)::if::ifs::switch]]." },

  { id: 55, section: "SQL",
    q: "A table has 100 rows, and the column phone is NULL on 20 of them. What does COUNT(*) return, and what does COUNT(phone) return?",
    a: "COUNT(*) returns [[100::100]] (all rows). COUNT(phone) returns [[80, because it skips the NULLs::80::skips null::ignores null::non-null::not null::excludes null]]." },

  { id: 56, section: "SQL",
    need: 2,
    q: "What does GROUP BY do?",
    a: "It [[puts rows with the same value(s) into groups::group::same value::share::same values::together]]. Aggregate functions ([[SUM, COUNT, AVG are computed once per group::aggregate::sum::count::avg::per group::each group]]), so the query returns [[one row per group::one row per group::one row for each::single row per::one row each::a row for each group]]." },

  { id: 57, section: "SQL",
    need: 2,
    q: "A query has SELECT region, product, SUM(sales) and GROUP BY region. Why does the query fail?",
    a: "product is [[not in the GROUP BY and not inside an aggregate::not in the group by::not grouped::not aggregated::missing from group by::not in group::neither]]. A region has [[many products, so one row per region cannot show a single product::many products::multiple products::more than one::ambiguous::which product::several products]]. Fix it by [[adding product to GROUP BY (or aggregating it)::add product::add it to group by::include product::group by product::aggregate it]]." },

  { id: 58, section: "SQL",
    q: "What is the difference between WHERE and HAVING?",
    a: "WHERE [[filters individual rows before grouping::filters rows::rows before::before group::individual rows::filter rows::before aggregat]]. HAVING [[filters groups after aggregation (it can use aggregates such as SUM)::filters groups::after group::after aggregat::on aggregates::aggregate::groups]]." },

  { id: 59, section: "SQL",
    q: "A query has ORDER BY, WHERE, LIMIT and GROUP BY clauses. In which order does the database carry out those four clauses?",
    a: "[[WHERE first, then GROUP BY, then ORDER BY, and LIMIT last::~where([^a-z]|then|and|first|next|finally|after)*group ?by([^a-z]|then|and|next|finally|after)*order ?by([^a-z]|then|and|next|finally|after)*limit]]." },

  { id: 60, section: "SQL",
    q: "What does a join do?",
    a: "A join [[combines rows from two tables into one result::combine::two tables::merge::connects::put together::brings together::links rows]] by [[matching related column values (keys)::match::key::related::on::equal]]." },

  { id: 61, section: "SQL",
    q: "What does the ON clause of a join tell the database?",
    a: "[[The matching condition::condition::criteria::rule::how to match]]: [[which columns (keys) of the two tables must be equal to pair up the rows::columns::keys::equal::match::pair::compare]], for example orders.customer_id = customers.id." },

  { id: 62, section: "SQL",
    q: "What is a one-to-many relationship, and which of the two tables holds the foreign key?",
    a: "[[One row in the first table matches many rows in the second (for example, one customer has many orders)::one row::many rows::one customer::many orders::one to many::each row in the first]]. The [[\"many\" table holds the foreign key (here, orders)::many side::orders table::many table::table on the many::the many table]]." },

  { id: 63, section: "SQL",
    q: "What is the difference between an inner join and a left join?",
    a: "An inner join returns [[only the rows that have a match in both tables::only matching::only rows that match::match in both::matches in both::only the matches]]. A left join keeps [[every row of the left table::all rows from the left::all left::all rows of the left::every row from the left::every row of the left::left table]]; rows with no match get [[NULL in the right table's columns::null]]." },

  { id: 64, section: "SQL",
    need: 2,
    q: "A left join from customers to orders is followed by WHERE orders.status = 'Shipped'. What happens to the customers with no order, and where is the condition written so that those customers stay in the result?",
    a: "Customers with no order get [[NULL for orders.status, and the condition is not true for NULL, so they are dropped::dropped::removed::lost::disappear::excluded::filtered out::eliminated]], so the left join [[behaves like an inner join::inner join::acts like an inner join::becomes an inner join]]. Write the condition [[in the ON clause instead of WHERE::on clause::in the on::put in on::move to on::into the on::on condition]]." },

  { id: 65, section: "SQL",
    q: "What is an anti-join, and how is it written with a left join?",
    a: "An anti-join returns the rows of one table that [[have no match in the other table (for example, customers with no orders)::no match::without a match::not in::no matching::have no::do not have::no corresponding]]. Write it as a [[LEFT JOIN::left join]] followed by [[WHERE the right table's key IS NULL::~is[ ]+null::is null::where null]]." },

  { id: 66, section: "SQL",
    q: "The orders table records a total of 500 for one order, and that order has three rows in the order lines table. A query joins orders to order lines and sums the order total. What does the sum give for this order, and why?",
    a: "It gives [[1500 (three times 500)::1500::three times::3 times::x 3::times three]], because after the join the [[order total is repeated on each of the three line rows::repeat::each row::each of the three::duplicated::every line::all three rows::copied]], so the join [[multiplies (double counts) the order total::double count::overcount::fan out::inflate::multiplied::counted three times::counts it three times]]." },

  { id: 67, section: "SQL",
    need: 1,
    q: "A join can repeat rows of the starting table or drop them. To find out whether that happened, an analyst makes one count in the starting table before the join and makes the same count in the joined result. What does the analyst count?",
    a: "The [[number of rows (or of distinct key values such as customer_id) in the starting table::count rows::number of rows::row count::count of rows::distinct::unique::count(*)::rows]], then compare it with the [[same count after the join: a different number means rows were repeated or dropped::before and after::compare::same count::different::changed::same number]]." },

  /* ───────────── EXCEL AND SQL ───────────── */
  { id: 68, section: "Excel and SQL",
    q: "A customer ID appears once in the customers table and on three rows of the orders table. An XLOOKUP in the customers table looks up that ID in the orders table. How many of the three orders does the XLOOKUP return, and how many rows does a join of customers to orders return for that customer?",
    a: "The XLOOKUP returns [[only one order (the first match)::first match::first order::only one::one order::just one::a single::one of the three::1 order::one]]. The join returns [[three rows, one per order::three rows::3 rows::all three::three::3 ::one per order::every order]]." },

  { id: 69, section: "Excel and SQL",
    need: 1,
    q: "A report is produced every month from new data. What advantage does a saved query have over a workbook of formulas?",
    a: "A saved query can simply be [[re-run on the new data without rebuilding anything::rerun::run again::re-run::refresh::reuse::repeat::run it again]]. It is [[repeatable, consistent and less error-prone than manual copying and extending formulas::reproducible::consistent::less error::fewer error::automat::manual::repeatable::error-prone]]." },

  { id: 70, section: "Excel and SQL",
    need: 3,
    q: "An analysis starts from several large database tables and ends with a small summary table and a chart. Which steps are better done in SQL and which in Excel, and why?",
    a: "Do the [[filtering, joining and aggregating of the large tables in SQL::sql::join::aggregate::filter::group::summarize::summarise]], because [[databases handle large volumes of data quickly (Excel has row limits and slows down)::large::big::volume::row limit::slow::million rows::millions::fast]]. Do the [[final summary, checks, chart and formatting in Excel::chart::format::presentation::visual::summary::pivot::graph]], because the [[small result is easy to inspect, visualize and share::small::easy::share::interactive::inspect::flexible::see]]." }
];

if (typeof module !== "undefined") module.exports = QUESTIONS;
