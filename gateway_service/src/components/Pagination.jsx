import React from 'react';

const Pagination = ({ uniqueId = 'pagination', currentPage, totalItems, itemsPerPage, onPageChange }) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return null;

    // Generate page numbers
    const getPageNumbers = () => {
        const pages = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            // Logic for ellipsis if many pages (simplified for now: show all or simple version)
            // Keeping it simple: Show first, last, and around current
            if (currentPage <= 4) {
                pages.push(1, 2, 3, 4, 5, '...', totalPages);
            } else if (currentPage >= totalPages - 3) {
                pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
            } else {
                pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
            }
        }
        return pages;
    };

    const pages = getPageNumbers();

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                title="Previous Page"
                style={{
                    padding: '0.5rem 0.75rem',
                    border: '1px solid #E2E8F0',
                    background: 'white',
                    borderRadius: '6px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    color: currentPage === 1 ? '#CBD5E1' : '#64748B',
                    fontSize: '0.9rem'
                }}
            >
                ←
            </button>

            {pages.map((page, index) => (
                <button
                    key={`${uniqueId}-${index}`}
                    onClick={() => typeof page === 'number' ? onPageChange(page) : null}
                    disabled={page === '...'}
                    style={{
                        padding: '0.5rem 0.75rem',
                        border: page === currentPage ? '1px solid #3B82F6' : '1px solid #E2E8F0',
                        background: page === currentPage ? '#EFF6FF' : 'white',
                        color: page === currentPage ? '#2563EB' : '#64748B',
                        borderRadius: '6px',
                        cursor: page === '...' ? 'default' : 'pointer',
                        fontWeight: page === currentPage ? '600' : '400',
                        minWidth: '35px',
                        fontSize: '0.9rem'
                    }}
                >
                    {page}
                </button>
            ))}

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                title="Next Page"
                style={{
                    padding: '0.5rem 0.75rem',
                    border: '1px solid #E2E8F0',
                    background: 'white',
                    borderRadius: '6px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    color: currentPage === totalPages ? '#CBD5E1' : '#64748B',
                    fontSize: '0.9rem'
                }}
            >
                →
            </button>

            <div style={{ marginLeft: '1rem', fontSize: '0.8rem', color: '#94A3B8' }}>
                Showing {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems}
            </div>
        </div>
    );
};

export default Pagination;
