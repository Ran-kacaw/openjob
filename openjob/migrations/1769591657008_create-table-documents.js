/* eslint-disable camelcase */
exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('documents', {
    id: { type: 'VARCHAR(50)', primaryKey: true },
    user_id: {
      type: 'VARCHAR(50)',
      notNull: true,
      references: '"users"',
      onDelete: 'CASCADE',
    },
    filename: { type: 'VARCHAR(255)', notNull: true },
    original_name: { type: 'VARCHAR(255)', notNull: true },
    file_path: { type: 'TEXT', notNull: true },
    file_size: { type: 'INTEGER' },
    mime_type: { type: 'VARCHAR(100)' },
    created_at: { type: 'TIMESTAMPTZ', notNull: true, default: pgm.func('NOW()') },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('documents');
};
