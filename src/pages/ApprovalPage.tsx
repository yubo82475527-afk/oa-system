import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, ChevronRight, Filter } from 'lucide-react';
import Header from '@/components/Header';
import Avatar from '@/components/Avatar';
import { useUserStore } from '@/stores/userStore';
import { approvalsApi } from '@/api/approvals';
import type { Approval } from '@/types';
import { useLocale } from '@/i18n/LocaleContext';

interface ApprovalWithUser extends Approval {
  user?: {
    name: string;
    employee_id: string;
    department: string;
  };
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

export default function ApprovalPage() {
  const [activeTab, setActiveTab] = useState<'initiated' | 'pending'>('initiated');
  const [filter, setFilter] = useState('all');
  const [myApprovals, setMyApprovals] = useState<Approval[]>([]);
  const [toApprove, setToApprove] = useState<ApprovalWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useUserStore();
  const { t } = useLocale();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [my, toApp] = await Promise.all([
        approvalsApi.getMyApprovals(),
        approvalsApi.getApprovalsToApprove(),
      ]);
      setMyApprovals(my);
      setToApprove(toApp as ApprovalWithUser[]);
    } catch (err) {
      console.error('Failed to load approvals:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredApprovals = activeTab === 'initiated'
    ? myApprovals.filter(a => {
        if (filter === 'all') return true;
        return a.status === filter;
      })
    : toApprove.filter(a => {
        if (filter === 'all') return true;
        return filter === 'pending' ? a.status === 'pending' : a.status !== 'pending';
      });

  const getStatusColor = (status: string) => {
    return statusColors[status as keyof typeof statusColors] || 'bg-gray-100 text-gray-700';
  };

  const getStatusLabel = (status: string) => {
    return t.approval.status[status as keyof typeof t.approval.status] || status;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <Header title={t.approval.title} />
        <div className="pt-16 flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header title={t.approval.title} />
      
      <div className="pt-16">
        <div className="flex bg-white border-b border-gray-200">
          <button
            onClick={() => { setActiveTab('initiated'); setFilter('all'); }}
            className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
              activeTab === 'initiated' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
            }`}
          >
            {t.approval.initiated}
          </button>
          <button
            onClick={() => { setActiveTab('pending'); setFilter('all'); }}
            className={`flex-1 py-3 text-center text-sm font-medium transition-colors relative ${
              activeTab === 'pending' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500'
            }`}
          >
            {t.approval.pending}
            {toApprove.filter(a => a.status === 'pending').length > 0 && (
              <span className="absolute top-2 right-8 w-4 h-4 bg-danger text-white text-xs rounded-full flex items-center justify-center">
                {toApprove.filter(a => a.status === 'pending').length}
              </span>
            )}
          </button>
        </div>

        <div className="bg-white px-4 py-3 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex">
              {activeTab === 'initiated' ? (
                <>
                  {['all', 'pending', 'approved', 'rejected'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1 text-xs rounded-full mr-2 transition-colors ${
                        filter === f
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {f === 'all' ? t.approval.all : f === 'pending' ? t.approval.processing : f === 'approved' ? t.approval.approved : t.approval.rejected}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {['all', 'pending', 'processed'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1 text-xs rounded-full mr-2 transition-colors ${
                        filter === f
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {f === 'all' ? t.approval.all : f === 'pending' ? t.approval.pendingReview : t.approval.processed}
                    </button>
                  ))}
                </>
              )}
            </div>
            <button className="flex items-center text-gray-400 text-xs">
              <Filter size={16} />
              <span className="ml-1">{t.approval.filter}</span>
            </button>
          </div>
        </div>

        <div className="px-4 py-3 space-y-3">
          {filteredApprovals.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock size={24} className="text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm">{t.approval.noRecords}</p>
            </div>
          ) : (
            filteredApprovals.map((approval) => {
              const approvalWithUser = approval as ApprovalWithUser;
              const applicant = activeTab === 'pending'
                ? { name: approvalWithUser.user?.name, department: approvalWithUser.user?.department }
                : { name: user?.name, department: user?.department };
              const isPending = approval.status === 'pending';
              
              return (
                <button
                  key={approval.id}
                  onClick={() => navigate(`/approval/${approval.id}`)}
                  className={`w-full bg-white rounded-xl p-4 text-left transition-colors hover:bg-gray-50 ${!isPending ? 'opacity-75' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start">
                      {activeTab === 'pending' && applicant.name && (
                        <Avatar name={applicant.name} size="sm" className="mr-3" />
                      )}
                      <div>
                        <div className="flex items-center">
                          <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded mr-2">
                            {t.approval.applyType[approval.type as keyof typeof t.approval.applyType] || approval.type}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs ${getStatusColor(approval.status)}`}>
                            {getStatusLabel(approval.status)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {approval.start_date === approval.end_date
                            ? approval.start_date
                            : `${approval.start_date} - ${approval.end_date}`}
                        </p>
                        {activeTab === 'pending' && applicant.name && (
                          <p className="text-xs text-gray-400 mt-1">{applicant.name} · {applicant.department}</p>
                        )}
                        {activeTab === 'initiated' && (
                          <p className="text-xs text-gray-400 mt-1">{t.approval.currentNode}：{approval.current_node}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center">
                      {isPending ? (
                        <div className="flex items-center text-warning text-xs">
                          <Clock size={14} className="mr-1" />
                          {t.approval.pendingReview}
                        </div>
                      ) : approval.status === 'approved' ? (
                        <div className="flex items-center text-success text-xs">
                          <CheckCircle size={14} className="mr-1" />
                          {activeTab === 'pending' ? t.approval.approveResult.approved : t.approval.approved}
                        </div>
                      ) : (
                        <div className="flex items-center text-danger text-xs">
                          <XCircle size={14} className="mr-1" />
                          {activeTab === 'pending' ? t.approval.approveResult.rejected : t.approval.rejected}
                        </div>
                      )}
                      <ChevronRight size={16} className="text-gray-300 ml-2" />
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
