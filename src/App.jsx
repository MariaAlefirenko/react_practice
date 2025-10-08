/* eslint-disable function-paren-newline */
/* eslint-disable jsx-a11y/accessible-emoji */
import React, { useState } from 'react';
import cn from 'classnames';
import './App.scss';

import usersFromServer from './api/users';
import categoriesFromServer from './api/categories';
import productsFromServer from './api/products';

const products = productsFromServer.map(product => {
  const category =
    categoriesFromServer.find(c => c.id === product.categoryId) || null;
  const user = category
    ? usersFromServer.find(u => u.id === category.ownerId) || null
    : null;

  return { ...product, category, user };
});

export const App = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [sortByColumn, setSortByColumn] = useState({
    field: null,
    direction: null,
  });

  const columns = [
    { field: 'id', title: 'ID' },
    { field: 'name', title: 'Product' },
    { field: 'category', title: 'Category' },
    { field: 'user', title: 'User' },
  ];

  let visibleProducts = selectedUser
    ? products.filter(product => product.user.id === selectedUser)
    : products;

  if (search.trim() !== '') {
    visibleProducts = visibleProducts.filter(product =>
      product.name.toLowerCase().includes(search.toLowerCase()),
    );
  }

  if (selectedCategory.length > 0) {
    visibleProducts = visibleProducts.filter(product =>
      selectedCategory.includes(product.category.id),
    );
  }

  if (sortByColumn.field && sortByColumn.direction) {
    visibleProducts = [...visibleProducts].sort((a, b) => {
      let aValue;
      let bValue;

      switch (sortByColumn.field) {
        case 'id':
          aValue = a.id;
          bValue = b.id;
          break;
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'category':
          aValue = a.category.title.toLowerCase();
          bValue = b.category.title.toLowerCase();
          break;
        case 'user':
          aValue = a.user.name.toLowerCase();
          bValue = b.user.name.toLowerCase();
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortByColumn.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortByColumn.direction === 'asc' ? 1 : -1;

      return 0;
    });
  }

  const hasProducts = visibleProducts.length > 0;

  const toggleCategory = categoryId => {
    setSelectedCategory(currentIds =>
      currentIds.includes(categoryId)
        ? currentIds.filter(id => id !== categoryId)
        : [...currentIds, categoryId],
    );
  };

  const handleSort = field => {
    setSortByColumn(prev => {
      if (prev.field === field) {
        if (prev.direction === 'asc') {
          return { field, direction: 'desc' };
        }

        if (prev.direction === 'desc') {
          return { field: null, direction: null };
        }
      }

      return { field, direction: 'asc' };
    });
  };

  return (
    <div className="section">
      <div className="container">
        <h1 className="title">Product Categories</h1>

        <div className="block">
          <nav className="panel">
            <p className="panel-heading">Filters</p>

            <p className="panel-tabs has-text-weight-bold">
              <a
                href="#/"
                className={cn({ 'is-active': selectedUser === null })}
                onClick={() => setSelectedUser(null)}
                data-cy="FilterAllUsers"
              >
                All
              </a>

              {usersFromServer.map(user => (
                <a
                  key={user.id}
                  href="#/"
                  className={cn({ 'is-active': selectedUser === user.id })}
                  onClick={() => setSelectedUser(user.id)}
                  data-cy="FilterUser"
                >
                  {user.name}
                </a>
              ))}
            </p>

            <div className="panel-block">
              <p className="control has-icons-left has-icons-right">
                <input
                  data-cy="SearchField"
                  type="text"
                  className="input"
                  placeholder="Search"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />

                <span className="icon is-left">
                  <i className="fas fa-search" aria-hidden="true" />
                </span>

                {search && (
                  <span className="icon is-right">
                    {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <button
                      data-cy="ClearButton"
                      type="button"
                      className="delete"
                      onClick={() => setSearch('')}
                    />
                  </span>
                )}
              </p>
            </div>

            <div className="panel-block is-flex-wrap-wrap">
              <a
                href="#/"
                data-cy="AllCategories"
                className={cn('button mr-6', 'is-success', {
                  'is-outlined': selectedCategory.length === 0,
                })}
                onClick={() => setSelectedCategory([])}
              >
                All
              </a>

              {categoriesFromServer.map(category => (
                <a
                  key={category.id}
                  href="#/"
                  data-cy="Category"
                  className={cn('button', 'mr-2', 'my-1', {
                    'is-info': selectedCategory.includes(category.id),
                  })}
                  onClick={() => toggleCategory(category.id)}
                >
                  {category.title}
                </a>
              ))}
            </div>

            <div className="panel-block">
              <a
                data-cy="ResetAllButton"
                href="#/"
                className="button is-link is-outlined is-fullwidth"
                onClick={() => {
                  setSelectedUser(null);
                  setSearch('');
                  setSelectedCategory([]);
                  setSortByColumn({
                    field: null,
                    direction: null,
                  });
                }}
              >
                Reset all filters
              </a>
            </div>
          </nav>
        </div>

        <div className="box table-container">
          {!hasProducts && (
            <p data-cy="NoMatchingMessage">
              No products matching selected criteria
            </p>
          )}

          {hasProducts && (
            <table
              data-cy="ProductTable"
              className="table is-striped is-narrow is-fullwidth"
            >
              <thead>
                <tr>
                  {columns.map(({ field, title }) => (
                    <th
                      key={field}
                      onClick={() => handleSort(field)}
                      className="is-clickable"
                    >
                      <span className="is-flex is-flex-wrap-nowrap">
                        {title}
                        <a href="#/">
                          <span className="icon">
                            <i
                              data-cy="SortIcon"
                              className={cn('fas', {
                                'fa-sort': sortByColumn.field !== field,
                                'fa-sort-up':
                                  sortByColumn.field === field &&
                                  sortByColumn.direction === 'asc',
                                'fa-sort-down':
                                  sortByColumn.field === field &&
                                  sortByColumn.direction === 'desc',
                              })}
                            />
                          </span>
                        </a>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleProducts.map(product => {
                  const { id, name, category, user } = product;

                  return (
                    <tr key={id} data-cy="Product">
                      <td className="has-text-weight-bold" data-cy="ProductId">
                        {id}
                      </td>

                      <td data-cy="ProductName">{name}</td>

                      <td data-cy="ProductCategory">
                        {category.icon} - {category.title}
                      </td>

                      <td
                        data-cy="ProductUser"
                        className={cn({
                          'has-text-link': user.sex === 'm',
                          'has-text-danger': user.sex === 'f',
                        })}
                      >
                        {user.name}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
