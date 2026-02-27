import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../AuthContext';
import { Helmet } from 'react-helmet-async';
import { 
  Package, 
  CreditCard, 
  Gift, 
  Star, 
  ChevronRight, 
  Clock, 
  CheckCircle2, 
  Truck,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface OrderItem {
  id: number;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  image: string;
}

interface Order {
  id: number;
  total: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

interface Certificate {
  id: number;
  code: string;
  balance: number;
  status: string;
}

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [profileRes, ordersRes, certRes] = await Promise.all([
          fetch('/api/user/profile', { headers }),
          fetch('/api/user/orders', { headers }),
          fetch('/api/user/certificates', { headers })
        ]);

        if (profileRes.ok) setProfile(await profileRes.json());
        if (ordersRes.ok) setOrders(await ordersRes.json());
        if (certRes.ok) setCertificates(await certRes.json());
      } catch (error) {
        console.error('Failed to fetch profile data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activeOrders = orders.filter(o => o.status === 'pending' || o.status === 'paid');
  const pastOrders = orders.filter(o => o.status === 'delivered' || o.status === 'cancelled');

  return (
    <div className="min-h-screen bg-[#fcfcfc] pt-24 pb-32">
      <Helmet>
        <title>Личный кабинет | POLSEN</title>
      </Helmet>

      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header / Loyalty Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 bg-black text-white p-8 rounded-[2rem] relative overflow-hidden group"
          >
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-12">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] opacity-50 mb-1">Loyalty Program</p>
                  <h2 className="text-2xl font-display font-bold uppercase tracking-widest">POLSEN PRIVILEGE</h2>
                </div>
                <Star className="text-yellow-400 fill-yellow-400" size={24} />
              </div>
              
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-50 mb-2">Накопленные баллы</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-display font-bold">{profile?.loyalty_points || 0}</span>
                    <span className="text-sm uppercase tracking-widest opacity-70">баллов</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-[0.2em] opacity-50 mb-1">Ваш статус</p>
                  <p className="text-sm font-bold uppercase tracking-widest">Silver Member</p>
                </div>
              </div>
            </div>
            
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/10 transition-colors" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24 blur-2xl" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-black/5 p-8 rounded-[2rem] flex flex-col justify-between"
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-black/30 mb-6">Подарочные сертификаты</p>
              {certificates.length > 0 ? (
                <div className="space-y-4">
                  {certificates.map(cert => (
                    <div key={cert.id} className="flex items-center justify-between p-4 bg-black/5 rounded-2xl">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest">{cert.code}</p>
                        <p className="text-[10px] text-brand-grey">{cert.balance.toLocaleString()} ₽</p>
                      </div>
                      <Gift size={18} className="text-black/20" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Gift size={32} className="mx-auto text-black/5 mb-4" />
                  <p className="text-[11px] text-brand-grey uppercase tracking-widest">У вас пока нет сертификатов</p>
                </div>
              )}
            </div>
            <button className="w-full mt-6 py-4 border border-black/10 rounded-2xl text-[10px] uppercase tracking-widest font-bold hover:bg-black hover:text-white transition-all">
              Активировать код
            </button>
          </motion.div>
        </div>

        {/* Orders Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Active Orders */}
          <div className="lg:col-span-2 space-y-8">
            <section>
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-display font-bold uppercase tracking-widest">Активные заказы</h3>
                <span className="text-[10px] font-bold bg-black text-white px-2 py-0.5 rounded-full">
                  {activeOrders.length}
                </span>
              </div>
              
              {activeOrders.length > 0 ? (
                <div className="space-y-4">
                  {activeOrders.map(order => (
                    <div key={order.id} className="bg-white border border-black/5 rounded-[2rem] p-6 overflow-hidden">
                      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-black/5 rounded-2xl flex items-center justify-center">
                            <Package size={20} />
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-widest">Заказ #{order.id}</p>
                            <p className="text-[10px] text-brand-grey">{new Date(order.created_at).toLocaleDateString('ru-RU')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-full">
                          <Truck size={14} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">В пути</span>
                        </div>
                      </div>

                      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex-shrink-0 w-20 aspect-[3/4] rounded-xl overflow-hidden bg-black/5">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 pt-6 border-t border-black/5 flex justify-between items-center">
                        <p className="text-[11px] font-bold uppercase tracking-widest">Итого: {order.total.toLocaleString()} ₽</p>
                        <button className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest hover:gap-3 transition-all">
                          Детали заказа <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-black/5 rounded-[2rem] p-12 text-center">
                  <Package size={48} className="mx-auto text-black/5 mb-4" />
                  <p className="text-[11px] text-brand-grey uppercase tracking-widest">Нет активных заказов</p>
                  <Link to="/" className="inline-block mt-6 text-[10px] font-bold uppercase tracking-widest border-b border-black pb-1">
                    Перейти к покупкам
                  </Link>
                </div>
              )}
            </section>

            {/* Past Orders */}
            <section>
              <h3 className="text-lg font-display font-bold uppercase tracking-widest mb-8">История заказов</h3>
              <div className="space-y-4">
                {pastOrders.length > 0 ? (
                  pastOrders.map(order => (
                    <div key={order.id} className="flex items-center justify-between p-6 bg-white border border-black/5 rounded-2xl hover:border-black/20 transition-colors cursor-pointer group">
                      <div className="flex items-center gap-6">
                        <div className="text-[10px] font-bold text-black/30 group-hover:text-black transition-colors">
                          {new Date(order.created_at).toLocaleDateString('ru-RU', { month: 'short', day: 'numeric' })}
                        </div>
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-widest">Заказ #{order.id}</p>
                          <p className="text-[10px] text-brand-grey">{order.items.length} товара • {order.total.toLocaleString()} ₽</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
                          order.status === 'delivered' ? 'bg-emerald-50 text-emerald-600' : 'bg-black/5 text-brand-grey'
                        }`}>
                          {order.status === 'delivered' ? 'Доставлен' : 'Отменен'}
                        </span>
                        <ChevronRight size={16} className="text-black/10 group-hover:text-black transition-colors" />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-brand-grey uppercase tracking-widest text-center py-12 border border-dashed border-black/10 rounded-2xl">
                    История пуста
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div className="bg-white border border-black/5 p-8 rounded-[2rem]">
              <h4 className="text-[10px] uppercase tracking-[0.3em] font-bold text-black/30 mb-6">Ваши данные</h4>
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brand-grey mb-1">Email</p>
                  <p className="text-[13px] font-bold">{user?.email}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-brand-grey mb-1">Адрес доставки</p>
                  <p className="text-[13px] font-bold">Москва, ул. Тверская, 12, кв. 45</p>
                </div>
                <button className="text-[10px] font-bold uppercase tracking-widest border-b border-black pb-1 hover:opacity-50 transition-opacity">
                  Редактировать
                </button>
              </div>
            </div>

            <div className="bg-emerald-50 p-8 rounded-[2rem]">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle2 className="text-emerald-600" size={20} />
                <h4 className="text-[11px] uppercase tracking-widest font-bold text-emerald-600">Безопасность</h4>
              </div>
              <p className="text-[11px] text-emerald-800/70 leading-relaxed">
                Ваш аккаунт защищен двухфакторной аутентификацией. Все данные зашифрованы.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
