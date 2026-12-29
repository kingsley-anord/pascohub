import { expect, it } from 'vitest';

import { showCourseTitle } from './courseTitle';

it.each([
  ['DATA STRUCTURES AND ALGORITHMS', 'Data Structures and Algorithms'],
  ['THE HISTORY OF GHANA', 'The History of Ghana'],
  ['CALCULUS II', 'Calculus II'],
  ['ICT IN EDUCATION', 'ICT in Education'],
  ['INTRODUCTION TO SQL', 'Introduction to SQL'],
  ["WOMEN'S HEALTH: AN OVERVIEW", "Women's Health: An Overview"],
  ['E-COMMERCE (PART 2)', 'E-Commerce (Part 2)'],
  ['PEER-TO-PEER SYSTEMS', 'Peer-to-Peer Systems'],
  ['C PROGRAMMING', 'C Programming'],
  ['2ND YEAR 3D DESIGN & CO2', '2nd Year 3D Design & CO2'],
  ['THINGS TO LOOK FOR', 'Things to Look For'],
  ['ÉCONOMIE', 'Économie'],
])('shows %s as %s', (title, shown) => {
  expect(showCourseTitle(title)).toBe(shown);
});

it.each(['Data Structures', 'Introduction to SQL', 'eBusiness', 'intro to law', '', '101'])('leaves "%s" as it is', (title) => {
  expect(showCourseTitle(title)).toBe(title);
});
